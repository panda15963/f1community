-- Sync driver car numbers to the official 2026 FIA Formula 1 Entry List
-- Notable 2026 changes: Lando Norris (#4 -> #1 as 2025 WDC), Max Verstappen (#1 -> #3)

update public.drivers
set number = 1, updated_at = now()
where id = 'norris' or upper(code) = 'NOR';

update public.drivers
set number = 3, updated_at = now()
where id = 'verstappen' or upper(code) = 'VER';

update public.drivers
set number = 5, updated_at = now()
where upper(code) = 'BOR';

update public.drivers
set number = 6, updated_at = now()
where upper(code) = 'HAD';

update public.drivers
set number = 10, updated_at = now()
where id = 'gasly' or upper(code) = 'GAS';

update public.drivers
set number = 11, updated_at = now()
where upper(code) = 'PER';

update public.drivers
set number = 12, updated_at = now()
where id = 'antonelli' or upper(code) = 'ANT';

update public.drivers
set number = 14, updated_at = now()
where id = 'alonso' or upper(code) = 'ALO';

update public.drivers
set number = 16, updated_at = now()
where id = 'leclerc' or upper(code) = 'LEC';

update public.drivers
set number = 18, updated_at = now()
where upper(code) = 'STR';

update public.drivers
set number = 23, updated_at = now()
where id = 'albon' or upper(code) = 'ALB';

update public.drivers
set number = 27, updated_at = now()
where id = 'hulkenberg' or upper(code) = 'HUL';

update public.drivers
set number = 30, updated_at = now()
where upper(code) = 'LAW';

update public.drivers
set number = 31, updated_at = now()
where upper(code) = 'OCO';

update public.drivers
set number = 41, updated_at = now()
where upper(code) = 'LIN';

update public.drivers
set number = 43, updated_at = now()
where upper(code) = 'COL';

update public.drivers
set number = 44, updated_at = now()
where id = 'hamilton' or upper(code) = 'HAM';

update public.drivers
set number = 55, updated_at = now()
where id = 'sainz' or upper(code) = 'SAI';

update public.drivers
set number = 63, updated_at = now()
where id = 'russell' or upper(code) = 'RUS';

update public.drivers
set number = 77, updated_at = now()
where upper(code) = 'BOT';

update public.drivers
set number = 81, updated_at = now()
where id = 'piastri' or upper(code) = 'PIA';

update public.drivers
set number = 87, updated_at = now()
where upper(code) = 'BEA';
