-- Mark 2026 season finale as completed and seed 2027 F1 World Championship calendar (24 rounds)

update public.races
set status = 'completed'
where season <= 2026 and status <> 'completed';

insert into public.circuits (id, name, country, city, length_km, laps, lap_record, latitude, longitude)
values
  ('bahrain', 'Bahrain International Circuit', 'Bahrain', 'Sakhir', 5.412, 57, '1:31.447 (P. de la Rosa, 2005)', 26.0325, 50.5106),
  ('jeddah', 'Jeddah Corniche Circuit', 'Saudi Arabia', 'Jeddah', 6.174, 50, '1:30.734 (L. Hamilton, 2021)', 21.6319, 39.1044),
  ('albert-park', 'Albert Park Circuit', 'Australia', 'Melbourne', 5.278, 58, '1:19.813 (C. Leclerc, 2024)', -37.8497, 144.9680),
  ('suzuka', 'Suzuka International Racing Course', 'Japan', 'Suzuka', 5.807, 53, '1:30.965 (K. Antonelli, 2025)', 34.8431, 136.5407),
  ('shanghai', 'Shanghai International Circuit', 'China', 'Shanghai', 5.451, 56, '1:32.238 (M. Schumacher, 2004)', 31.3389, 121.2197),
  ('miami', 'Miami International Autodrome', 'United States', 'Miami', 5.412, 57, '1:29.708 (M. Verstappen, 2023)', 25.9581, -80.2389),
  ('montreal', 'Circuit Gilles Villeneuve', 'Canada', 'Montreal', 4.361, 70, '1:13.078 (V. Bottas, 2019)', 45.5000, -73.5228),
  ('monaco', 'Circuit de Monaco', 'Monaco', 'Monte Carlo', 3.337, 78, '1:12.909 (L. Hamilton, 2021)', 43.7347, 7.4206),
  ('portimao', 'Algarve International Circuit', 'Portugal', 'Portimão', 4.653, 66, '1:18.750 (L. Hamilton, 2020)', 37.2270, -8.6267),
  ('silverstone', 'Silverstone Circuit', 'United Kingdom', 'Silverstone', 5.891, 52, '1:27.097 (M. Verstappen, 2020)', 52.0786, -1.0169),
  ('spielberg', 'Red Bull Ring', 'Austria', 'Spielberg', 4.318, 71, '1:05.619 (C. Sainz, 2020)', 47.2197, 14.7647),
  ('spa', 'Circuit de Spa-Francorchamps', 'Belgium', 'Stavelot', 7.004, 44, '1:44.701 (S. Perez, 2024)', 50.4372, 5.9714),
  ('hungaroring', 'Hungaroring', 'Hungary', 'Budapest', 4.381, 70, '1:16.627 (L. Hamilton, 2020)', 47.5789, 19.2486),
  ('monza', 'Autodromo Nazionale Monza', 'Italy', 'Monza', 5.793, 53, '1:21.046 (R. Barrichello, 2004)', 45.6156, 9.2811),
  ('madrid', 'Madrid Street Circuit', 'Spain', 'Madrid', 5.474, 57, 'TBD (New Circuit)', 40.4658, -3.6164),
  ('baku', 'Baku City Circuit', 'Azerbaijan', 'Baku', 6.003, 51, '1:43.009 (C. Leclerc, 2019)', 40.3725, 49.8533),
  ('istanbul', 'Istanbul Park', 'Türkiye', 'Istanbul', 5.338, 58, '1:24.770 (J.P. Montoya, 2005)', 40.9517, 29.4050),
  ('singapore', 'Marina Bay Street Circuit', 'Singapore', 'Singapore', 4.940, 62, '1:34.486 (D. Ricciardo, 2024)', 1.2914, 103.8640),
  ('cota', 'Circuit of the Americas', 'United States', 'Austin', 5.513, 56, '1:36.169 (C. Leclerc, 2019)', 30.1328, -97.6411),
  ('mexico-city', 'Autódromo Hermanos Rodríguez', 'Mexico', 'Mexico City', 4.304, 71, '1:17.774 (V. Bottas, 2021)', 19.4042, -99.0907),
  ('interlagos', 'Autódromo José Carlos Pace', 'Brazil', 'São Paulo', 4.309, 71, '1:10.540 (V. Bottas, 2018)', -23.7036, -46.6997),
  ('las-vegas', 'Las Vegas Strip Circuit', 'United States', 'Las Vegas', 6.201, 50, '1:34.876 (L. Norris, 2024)', 36.1147, -115.1728),
  ('lusail', 'Lusail International Circuit', 'Qatar', 'Lusail', 5.419, 57, '1:22.384 (L. Norris, 2024)', 25.4900, 51.4542),
  ('yas-marina', 'Yas Marina Circuit', 'United Arab Emirates', 'Abu Dhabi', 5.281, 58, '1:25.637 (K. Magnussen, 2024)', 24.4672, 54.6031)
on conflict (id) do update
  set latitude = excluded.latitude,
      longitude = excluded.longitude;

insert into public.races (id, season, round, name, circuit_id, circuit_name, country, race_date, status)
values
  ('2027-r01-bahrain', 2027, 1, 'Bahrain Grand Prix', 'bahrain', 'Bahrain International Circuit', 'Bahrain', '2027-03-14', 'upcoming'),
  ('2027-r02-saudi', 2027, 2, 'Saudi Arabian Grand Prix', 'jeddah', 'Jeddah Corniche Circuit', 'Saudi Arabia', '2027-03-21', 'upcoming'),
  ('2027-r03-australia', 2027, 3, 'Australian Grand Prix', 'albert-park', 'Albert Park Circuit', 'Australia', '2027-04-04', 'upcoming'),
  ('2027-r04-japan', 2027, 4, 'Japanese Grand Prix', 'suzuka', 'Suzuka International Racing Course', 'Japan', '2027-04-11', 'upcoming'),
  ('2027-r05-china', 2027, 5, 'Chinese Grand Prix', 'shanghai', 'Shanghai International Circuit', 'China', '2027-04-18', 'upcoming'),
  ('2027-r06-miami', 2027, 6, 'Miami Grand Prix', 'miami', 'Miami International Autodrome', 'United States', '2027-05-02', 'upcoming'),
  ('2027-r07-canada', 2027, 7, 'Canadian Grand Prix', 'montreal', 'Circuit Gilles Villeneuve', 'Canada', '2027-05-23', 'upcoming'),
  ('2027-r08-monaco', 2027, 8, 'Monaco Grand Prix', 'monaco', 'Circuit de Monaco', 'Monaco', '2027-06-06', 'upcoming'),
  ('2027-r09-portugal', 2027, 9, 'Portuguese Grand Prix', 'portimao', 'Algarve International Circuit', 'Portugal', '2027-06-20', 'upcoming'),
  ('2027-r10-britain', 2027, 10, 'British Grand Prix', 'silverstone', 'Silverstone Circuit', 'United Kingdom', '2027-07-04', 'upcoming'),
  ('2027-r11-austria', 2027, 11, 'Austrian Grand Prix', 'spielberg', 'Red Bull Ring', 'Austria', '2027-07-11', 'upcoming'),
  ('2027-r12-belgium', 2027, 12, 'Belgian Grand Prix', 'spa', 'Circuit de Spa-Francorchamps', 'Belgium', '2027-07-25', 'upcoming'),
  ('2027-r13-hungary', 2027, 13, 'Hungarian Grand Prix', 'hungaroring', 'Hungaroring', 'Hungary', '2027-08-01', 'upcoming'),
  ('2027-r14-italy', 2027, 14, 'Italian Grand Prix', 'monza', 'Autodromo Nazionale Monza', 'Italy', '2027-09-05', 'upcoming'),
  ('2027-r15-spain', 2027, 15, 'Spanish Grand Prix', 'madrid', 'Madrid Street Circuit', 'Spain', '2027-09-12', 'upcoming'),
  ('2027-r16-azerbaijan', 2027, 16, 'Azerbaijan Grand Prix', 'baku', 'Baku City Circuit', 'Azerbaijan', '2027-09-26', 'upcoming'),
  ('2027-r17-turkey', 2027, 17, 'Turkish Grand Prix', 'istanbul', 'Istanbul Park', 'Türkiye', '2027-10-03', 'upcoming'),
  ('2027-r18-singapore', 2027, 18, 'Singapore Grand Prix', 'singapore', 'Marina Bay Street Circuit', 'Singapore', '2027-10-10', 'upcoming'),
  ('2027-r19-usa', 2027, 19, 'United States Grand Prix', 'cota', 'Circuit of the Americas', 'United States', '2027-10-24', 'upcoming'),
  ('2027-r20-mexico', 2027, 20, 'Mexico City Grand Prix', 'mexico-city', 'Autódromo Hermanos Rodríguez', 'Mexico', '2027-10-31', 'upcoming'),
  ('2027-r21-brazil', 2027, 21, 'São Paulo Grand Prix', 'interlagos', 'Autódromo José Carlos Pace', 'Brazil', '2027-11-07', 'upcoming'),
  ('2027-r22-las-vegas', 2027, 22, 'Las Vegas Grand Prix', 'las-vegas', 'Las Vegas Strip Circuit', 'United States', '2027-11-20', 'upcoming'),
  ('2027-r23-qatar', 2027, 23, 'Qatar Grand Prix', 'lusail', 'Lusail International Circuit', 'Qatar', '2027-12-05', 'upcoming'),
  ('2027-r24-abu-dhabi', 2027, 24, 'Abu Dhabi Grand Prix', 'yas-marina', 'Yas Marina Circuit', 'United Arab Emirates', '2027-12-12', 'upcoming')
on conflict (id) do update
  set race_date = excluded.race_date,
      status = excluded.status;
