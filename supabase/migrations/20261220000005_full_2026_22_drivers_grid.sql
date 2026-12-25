-- Upsert complete 2026 FIA Formula 1 22-driver grid (11 teams x 2 drivers) with official 2026 numbers & portraits
insert into public.drivers (id, number, code, name, nationality, team_id, team_name, points, image_url)
values
  ('norris', 1, 'NOR', 'Lando Norris', 'GBR', 'mclaren', 'McLaren', 398, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/mclaren/lannor01/2026mclarenlannor01right.webp'),
  ('leclerc', 16, 'LEC', 'Charles Leclerc', 'MON', 'ferrari', 'Ferrari', 389, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/ferrari/chalec01/2026ferrarichalec01right.webp'),
  ('verstappen', 3, 'VER', 'Max Verstappen', 'NED', 'red-bull', 'Red Bull Racing', 381, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/redbullracing/maxver01/2026redbullracingmaxver01right.webp'),
  ('piastri', 81, 'PIA', 'Oscar Piastri', 'AUS', 'mclaren', 'McLaren', 324, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/mclaren/oscpia01/2026mclarenoscpia01right.webp'),
  ('hamilton', 44, 'HAM', 'Lewis Hamilton', 'GBR', 'ferrari', 'Ferrari', 312, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/ferrari/lewham01/2026ferrarilewham01right.webp'),
  ('russell', 63, 'RUS', 'George Russell', 'GBR', 'mercedes', 'Mercedes', 278, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/mercedes/georus01/2026mercedesgeorus01right.webp'),
  ('hadjar', 6, 'HAD', 'Isack Hadjar', 'FRA', 'red-bull', 'Red Bull Racing', 213, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/redbullracing/isahad01/2026redbullracingisahad01right.webp'),
  ('antonelli', 12, 'ANT', 'Kimi Antonelli', 'ITA', 'mercedes', 'Mercedes', 208, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/mercedes/andant01/2026mercedesandant01right.webp'),
  ('alonso', 14, 'ALO', 'Fernando Alonso', 'ESP', 'aston-martin', 'Aston Martin', 164, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/astonmartin/feralo01/2026astonmartinferalo01right.webp'),
  ('sainz', 55, 'SAI', 'Carlos Sainz', 'ESP', 'williams', 'Williams', 102, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/williams/carsai01/2026williamscarsai01right.webp'),
  ('stroll', 18, 'STR', 'Lance Stroll', 'CAN', 'aston-martin', 'Aston Martin', 78, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/astonmartin/lanstr01/2026astonmartinlanstr01right.webp'),
  ('gasly', 10, 'GAS', 'Pierre Gasly', 'FRA', 'alpine', 'Alpine', 68, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/alpine/piegas01/2026alpinepiegas01right.webp'),
  ('lawson', 30, 'LAW', 'Liam Lawson', 'NZL', 'racing-bulls', 'Racing Bulls', 48, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/racingbulls/lialaw01/2026racingbullslialaw01right.webp'),
  ('albon', 23, 'ALB', 'Alexander Albon', 'THA', 'williams', 'Williams', 46, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/williams/alealb01/2026williamsalealb01right.webp'),
  ('ocon', 31, 'OCO', 'Esteban Ocon', 'FRA', 'haas', 'Haas F1 Team', 38, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/haasf1team/estoco01/2026haasf1teamestoco01right.webp'),
  ('hulkenberg', 27, 'HUL', 'Nico Hülkenberg', 'GER', 'audi', 'Audi', 34, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/audi/nichul01/2026audinichul01right.webp'),
  ('lindblad', 41, 'LIN', 'Arvid Lindblad', 'GBR', 'racing-bulls', 'Racing Bulls', 30, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/racingbulls/arvlin01/2026racingbullsarvlin01right.webp'),
  ('colapinto', 43, 'COL', 'Franco Colapinto', 'ARG', 'alpine', 'Alpine', 26, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/alpine/fracol01/2026alpinefracol01right.webp'),
  ('bearman', 87, 'BEA', 'Oliver Bearman', 'GBR', 'haas', 'Haas F1 Team', 24, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/haasf1team/olibea01/2026haasf1teamolibea01right.webp'),
  ('perez', 11, 'PER', 'Sergio Pérez', 'MEX', 'cadillac', 'Cadillac', 16, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/cadillac/serper01/2026cadillacserper01right.webp'),
  ('bortoleto', 5, 'BOR', 'Gabriel Bortoleto', 'BRA', 'audi', 'Audi', 12, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/audi/gabbor01/2026audigabbor01right.webp'),
  ('bottas', 77, 'BOT', 'Valtteri Bottas', 'FIN', 'cadillac', 'Cadillac', 12, 'https://media.formula1.com/image/upload/c_lfill,w_440/q_auto/v1740000000/common/f1/2026/cadillac/valbot01/2026cadillacvalbot01right.webp')
on conflict (id) do update
set
  number = excluded.number,
  code = excluded.code,
  name = excluded.name,
  nationality = excluded.nationality,
  team_id = excluded.team_id,
  team_name = excluded.team_name,
  image_url = excluded.image_url,
  updated_at = now();
