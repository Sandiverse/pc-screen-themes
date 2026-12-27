-- Each theme variant gets its own id. Votes and downloads pointed at a file name until now, which tied them to
-- something that may change; from here on a renamed file is one update in `variants`, and the design, colour and
-- layout are columns, so they can be compared.
--
-- Nobody has to fill the table in: a variant is added with its first vote or download, from the site's manifest.

create table public.variants (
  id integer generated always as identity primary key,
  device text not null,          -- 'kraken', 'xyz'
  design text not null,          -- 'dividida'
  colour text,
  layout text,                   -- NZXT CAM's mode (Kraken)
  orientation text,              -- XYZ
  file text not null unique,     -- the manifest's name for it, without a version number
  created_at timestamptz not null default now()
);

-- the variants that already have votes or downloads, from their file names
insert into public.variants (device, design, colour, layout, orientation, file)
select case when g.part is null then 'xyz' else 'kraken' end,
       coalesce(g.part[1], lower(regexp_replace(f.file, '(Neon)?V?\.vmax$', ''))),
       g.part[2],
       case when g.part is null then null else coalesce(g.part[3], case when g.part[1] in ('jarvis', 'reactor', 'turbina', 'retina', 'tunel') then null else 'dual' end) end,
       case when g.part is null then case when f.file ~ 'V\.vmax$' then 'vertical' else 'horizontal' end end,
       f.file
  from (select file from public.votes union select file from public.downloads union select file from public.stats) f
  left join lateral (
    select regexp_match(f.file, '^(.+?)-((?:verde|morado|cyan|rojo|naranja|ambar|rosa|azul|blanco)(?:-(?:verde|morado|cyan|rojo|naranja|ambar|rosa|azul|blanco))?)(?:-(single|triple|full))?\.gif$') as part
  ) g on true;

-- votes, downloads and totals point at the id instead of the name
drop view public.ranking, public.ranking_by_version;
drop trigger count_vote on public.votes;
drop trigger count_download on public.downloads;

alter table public.votes add column variant_id integer references public.variants (id) on delete cascade;
update public.votes t set variant_id = v.id from public.variants v where v.file = t.file;
alter table public.votes drop column file, alter column variant_id set not null, add primary key (variant_id, voter);
create index votes_ip_variant on public.votes (ip_hash, variant_id);

alter table public.downloads add column variant_id integer references public.variants (id) on delete cascade;
update public.downloads t set variant_id = v.id from public.variants v where v.file = t.file;
alter table public.downloads drop column file, alter column variant_id set not null, add primary key (variant_id, release, ip_hash, day);

alter table public.stats add column variant_id integer references public.variants (id) on delete cascade;
update public.stats t set variant_id = v.id from public.variants v where v.file = t.file;
alter table public.stats drop column file, add primary key (variant_id);

create or replace function private.count_vote() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    update public.stats s
       set likes = s.likes - (old.value = 1)::int, dislikes = s.dislikes - (old.value = -1)::int
     where s.variant_id = old.variant_id;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    insert into public.stats as s (variant_id, likes, dislikes)
    values (new.variant_id, (new.value = 1)::int, (new.value = -1)::int)
    on conflict (variant_id) do update set likes = s.likes + excluded.likes, dislikes = s.dislikes + excluded.dislikes;
  end if;
  return null;
end $$;
create trigger count_vote after insert or update or delete on public.votes
  for each row execute function private.count_vote();

create or replace function private.count_download() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    update public.stats s set downloads = s.downloads - 1 where s.variant_id = old.variant_id;
  else
    insert into public.stats as s (variant_id, downloads) values (new.variant_id, 1)
    on conflict (variant_id) do update set downloads = s.downloads + 1;
  end if;
  return null;
end $$;
create trigger count_download after insert or delete on public.downloads
  for each row execute function private.count_download();

-- A variant's id, adding it (or correcting its columns) if needed
create function private.variant_id(p_file text, p_device text, p_design text, p_colour text, p_layout text, p_orientation text)
returns integer language plpgsql set search_path = '' as $$
declare
  v_id integer;
begin
  select v.id into v_id from public.variants v
   where v.file = p_file
     and (v.device, v.design, v.colour, v.layout, v.orientation) is not distinct from (p_device, p_design, p_colour, p_layout, p_orientation);
  if v_id is null then
    insert into public.variants as v (file, device, design, colour, layout, orientation)
    values (p_file, p_device, p_design, p_colour, p_layout, p_orientation)
    on conflict (file) do update set device = excluded.device, design = excluded.design, colour = excluded.colour,
      layout = excluded.layout, orientation = excluded.orientation
    returning v.id into v_id;
  end if;
  return v_id;
end $$;

drop function public.cast_vote(text, uuid, integer, text, text), public.record_download(text, text, text);

-- Sets, changes or (p_value = 0) removes a vote. A new vote is refused when the same network already has 5 other
-- voters on that variant, or cast 100 votes in the last hour.
create function public.cast_vote(p_voter uuid, p_value integer, p_release text, p_ip_hash text, p_file text, p_device text,
  p_design text, p_colour text default null, p_layout text default null, p_orientation text default null)
returns table (accepted boolean, vote integer, likes integer) language plpgsql set search_path = '' as $$
declare
  v_id integer := private.variant_id(p_file, p_device, p_design, p_colour, p_layout, p_orientation);
  v_current integer;
  v_ok boolean := true;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash, 0));   -- one vote at a time per network
  select v.value into v_current from public.votes v where v.variant_id = v_id and v.voter = p_voter;

  if p_value = 0 then
    delete from public.votes v where v.variant_id = v_id and v.voter = p_voter;
    v_current := 0;
  elsif v_current is not null then
    if v_current <> p_value then
      update public.votes v set value = p_value, release = p_release, updated_at = now()
       where v.variant_id = v_id and v.voter = p_voter;
      v_current := p_value;
    end if;
  elsif (select count(*) from public.votes v where v.ip_hash = p_ip_hash and v.variant_id = v_id) >= 5
     or (select count(*) from public.votes v where v.ip_hash = p_ip_hash and v.created_at > now() - interval '1 hour') >= 100 then
    v_ok := false;
    v_current := 0;
  else
    insert into public.votes (variant_id, voter, value, release, ip_hash) values (v_id, p_voter, p_value, p_release, p_ip_hash);
    v_current := p_value;
  end if;

  return query select v_ok, v_current, coalesce((select s.likes from public.stats s where s.variant_id = v_id), 0);
end $$;

-- Counts a download, once per network, version and day and at most 300 a day per network. Returns the new total.
create function public.record_download(p_release text, p_ip_hash text, p_file text, p_device text, p_design text,
  p_colour text default null, p_layout text default null, p_orientation text default null)
returns integer language plpgsql set search_path = '' as $$
declare
  v_id integer := private.variant_id(p_file, p_device, p_design, p_colour, p_layout, p_orientation);
begin
  insert into public.downloads (variant_id, release, ip_hash)
  select v_id, p_release, p_ip_hash
   where (select count(*) from public.downloads d
           where d.ip_hash = p_ip_hash and d.day = (now() at time zone 'utc')::date) < 300
  on conflict do nothing;
  return coalesce((select s.downloads from public.stats s where s.variant_id = v_id), 0);
end $$;

-- Every file with activity as { "<file>": [likes, dislikes, downloads] }, in one value (see the first migration)
create or replace function public.all_stats() returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_object_agg(v.file, jsonb_build_array(s.likes, s.dislikes, s.downloads)), '{}'::jsonb)
    from public.stats s join public.variants v on v.id = s.variant_id
   where s.likes > 0 or s.dislikes > 0 or s.downloads > 0;
$$;

-- For the site's owner, in the dashboard's Table Editor
create view public.ranking with (security_invoker = true) as
  select v.id, v.device, v.design, v.colour, v.layout, v.orientation, s.likes, s.dislikes, s.downloads, s.likes - s.dislikes as net, v.file
    from public.stats s join public.variants v on v.id = s.variant_id
   order by s.likes - s.dislikes desc, s.downloads desc;

create view public.ranking_by_design with (security_invoker = true) as
  select device, design, sum(likes)::int as likes, sum(dislikes)::int as dislikes, sum(downloads)::int as downloads
    from public.ranking group by device, design order by sum(net) desc, sum(downloads) desc;

create view public.ranking_by_colour with (security_invoker = true) as
  select device, colour, sum(likes)::int as likes, sum(dislikes)::int as dislikes, sum(downloads)::int as downloads
    from public.ranking group by device, colour order by sum(net) desc, sum(downloads) desc;

create view public.ranking_by_version with (security_invoker = true) as
  select v.device, v.design, v.colour, v.layout, v.orientation, e.release,
         sum(e.likes)::int as likes, sum(e.dislikes)::int as dislikes, sum(e.downloads)::int as downloads
    from (
      select variant_id, release, (value = 1)::int as likes, (value = -1)::int as dislikes, 0 as downloads from public.votes
      union all
      select variant_id, release, 0, 0, 1 from public.downloads
    ) e join public.variants v on v.id = e.variant_id
   group by v.id, e.release
   order by v.device, v.design, v.colour, v.layout, v.orientation, e.release;

-- Access, as before: nothing for the public roles, just this for the server's
alter table public.variants enable row level security;
revoke all on public.variants, public.ranking, public.ranking_by_design, public.ranking_by_colour, public.ranking_by_version from anon, authenticated;
revoke execute on function private.variant_id(text, text, text, text, text, text),
  public.cast_vote(uuid, integer, text, text, text, text, text, text, text, text),
  public.record_download(text, text, text, text, text, text, text, text) from public, anon, authenticated;

grant usage on schema private to service_role;
grant select, insert, update, delete on public.variants to service_role;
grant select on public.ranking, public.ranking_by_design, public.ranking_by_colour, public.ranking_by_version to service_role;
grant execute on function private.variant_id(text, text, text, text, text, text),
  public.cast_vote(uuid, integer, text, text, text, text, text, text, text, text),
  public.record_download(text, text, text, text, text, text, text, text) to service_role;
