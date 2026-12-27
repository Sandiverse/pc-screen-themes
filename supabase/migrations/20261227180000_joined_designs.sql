-- jarvis / jarvis-temp, reactor / reactor-temp, turbina / turbina-temp and tunel / tunel-temp are one design each in
-- the gallery now: the first of each pair is its full-screen layout. Variants that already have votes or downloads
-- would be corrected with their next one; this does it at once, so the rankings by design add up. Their files, votes
-- and downloads stay as they are.
update public.variants set layout = 'full'
 where device = 'kraken' and design in ('jarvis', 'reactor', 'turbina', 'tunel') and layout is null;
update public.variants set design = regexp_replace(design, '-temp$', '')
 where device = 'kraken' and design in ('jarvis-temp', 'reactor-temp', 'turbina-temp', 'tunel-temp');
