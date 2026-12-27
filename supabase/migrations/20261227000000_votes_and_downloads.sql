-- Votes and download counts for the gallery.
--
-- A row points at a theme by its file name ('dividida-rojo-single.gif'). File names are unique and never change
-- between versions (README, "Downloads and versions"), so the catalogue itself stays in src/data/manifest.json and
-- the site's API only accepts files listed there. `release` is the version of the file at that moment: votes belong
-- to the file and carry over to its next versions, while ranking_by_version tells the versions apart.
--
-- Only the site's server (secret key, role service_role) can reach any of this. The public never sees dislikes.

create schema if not exists private;

-- one vote per visitor and file; `voter` is a random id kept in the visitor's browser
create table public.votes (
  file text not null,
  voter uuid not null,
  value smallint not null check (value in (-1, 1)),
  release text not null,
  ip_hash text not null,          -- keyed one-way hash of the network address, only to limit repeat votes
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (file, voter)
);
create index votes_ip_file on public.votes (ip_hash, file);
create index votes_ip_created on public.votes (ip_hash, created_at);

-- one download per network, file version and day, so repeated clicks don't inflate the count
create table public.downloads (
  file text not null,
  release text not null,
  ip_hash text not null,
  day date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  primary key (file, release, ip_hash, day)
);
create index downloads_ip_day on public.downloads (ip_hash, day);

-- running totals per file, kept by the triggers below (also when rows are deleted by hand in the dashboard)
create table public.stats (
  file text primary key,
  likes integer not null default 0,
  dislikes integer not null default 0,
  downloads integer not null default 0
);

create function private.count_vote() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    update public.stats s
       set likes = s.likes - (old.value = 1)::int, dislikes = s.dislikes - (old.value = -1)::int
     where s.file = old.file;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    insert into public.stats as s (file, likes, dislikes)
    values (new.file, (new.value = 1)::int, (new.value = -1)::int)
    on conflict (file) do update set likes = s.likes + excluded.likes, dislikes = s.dislikes + excluded.dislikes;
  end if;
  return null;
end $$;
create trigger count_vote after insert or update or delete on public.votes
  for each row execute function private.count_vote();

create function private.count_download() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    update public.stats s set downloads = s.downloads - 1 where s.file = old.file;
  else
    insert into public.stats as s (file, downloads) values (new.file, 1)
    on conflict (file) do update set downloads = s.downloads + 1;
  end if;
  return null;
end $$;
create trigger count_download after insert or delete on public.downloads
  for each row execute function private.count_download();

-- Sets, changes or (p_value = 0) removes a vote. A new vote is refused when the same network already has 5 other
-- voters on that file, or cast 100 votes in the last hour.
create function public.cast_vote(p_file text, p_voter uuid, p_value integer, p_release text, p_ip_hash text)
returns table (accepted boolean, vote integer, likes integer) language plpgsql set search_path = '' as $$
declare
  v_current integer;
  v_ok boolean := true;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash, 0));   -- one vote at a time per network
  select v.value into v_current from public.votes v where v.file = p_file and v.voter = p_voter;

  if p_value = 0 then
    delete from public.votes v where v.file = p_file and v.voter = p_voter;
    v_current := 0;
  elsif v_current is not null then
    if v_current <> p_value then
      update public.votes v set value = p_value, release = p_release, updated_at = now()
       where v.file = p_file and v.voter = p_voter;
      v_current := p_value;
    end if;
  elsif (select count(*) from public.votes v where v.ip_hash = p_ip_hash and v.file = p_file) >= 5
     or (select count(*) from public.votes v where v.ip_hash = p_ip_hash and v.created_at > now() - interval '1 hour') >= 100 then
    v_ok := false;
    v_current := 0;
  else
    insert into public.votes (file, voter, value, release, ip_hash) values (p_file, p_voter, p_value, p_release, p_ip_hash);
    v_current := p_value;
  end if;

  return query select v_ok, v_current, coalesce((select s.likes from public.stats s where s.file = p_file), 0);
end $$;

-- Counts a download: once per network, version and day, and at most 300 a day per network.
create function public.record_download(p_file text, p_release text, p_ip_hash text)
returns void language sql set search_path = '' as $$
  insert into public.downloads (file, release, ip_hash)
  select p_file, p_release, p_ip_hash
   where (select count(*) from public.downloads d
           where d.ip_hash = p_ip_hash and d.day = (now() at time zone 'utc')::date) < 300
  on conflict do nothing;
$$;

-- Every file with activity as { "<file>": [likes, dislikes, downloads] }. One value instead of rows, because the
-- Data API cuts results at 1,000 rows and there are more files than that.
create function public.all_stats() returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_object_agg(s.file, jsonb_build_array(s.likes, s.dislikes, s.downloads)), '{}'::jsonb)
    from public.stats s
   where s.likes > 0 or s.dislikes > 0 or s.downloads > 0;
$$;

-- For the site's owner, in the dashboard's Table Editor
create view public.ranking with (security_invoker = true) as
  select file, likes, dislikes, downloads, likes - dislikes as net
    from public.stats
   order by likes - dislikes desc, downloads desc;

create view public.ranking_by_version with (security_invoker = true) as
  select file, release, sum(likes)::int as likes, sum(dislikes)::int as dislikes, sum(downloads)::int as downloads
    from (
      select file, release, (value = 1)::int as likes, (value = -1)::int as dislikes, 0 as downloads from public.votes
      union all
      select file, release, 0, 0, 1 from public.downloads
    ) as events
   group by file, release
   order by file, release;

-- Access: row level security on and no policies, so the public roles get nothing; the server's role gets just this
alter table public.votes enable row level security;
alter table public.downloads enable row level security;
alter table public.stats enable row level security;
revoke all on public.votes, public.downloads, public.stats, public.ranking, public.ranking_by_version from anon, authenticated;
revoke execute on function public.cast_vote(text, uuid, integer, text, text), public.record_download(text, text, text),
  public.all_stats() from public, anon, authenticated;

grant select, insert, update, delete on public.votes, public.downloads, public.stats to service_role;
grant select on public.ranking, public.ranking_by_version to service_role;
grant execute on function public.cast_vote(text, uuid, integer, text, text), public.record_download(text, text, text),
  public.all_stats() to service_role;
