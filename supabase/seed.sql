-- 2026 F1 Season Seed Data for Supabase
insert into public.teams (id, name, full_name, base, team_principal, power_unit, color_hex, points)
values
  ('mclaren', 'McLaren', 'McLaren Formula 1 Team', 'Woking, United Kingdom', 'Andrea Stella', 'Mercedes', '#FF8000', 722),
  ('ferrari', 'Ferrari', 'Scuderia Ferrari HP', 'Maranello, Italy', 'Frédéric Vasseur', 'Ferrari', '#E8002D', 701),
  ('red-bull', 'Red Bull Racing', 'Oracle Red Bull Racing', 'Milton Keynes, United Kingdom', 'Laurent Mekies', 'Red Bull Ford', '#3671C6', 594),
  ('mercedes', 'Mercedes', 'Mercedes-AMG PETRONAS Formula One Team', 'Brackley, United Kingdom', 'Toto Wolff', 'Mercedes', '#27F4D2', 486),
  ('aston-martin', 'Aston Martin', 'Aston Martin Aramco Formula One Team', 'Silverstone, United Kingdom', 'Andy Cowell', 'Honda', '#229971', 242),
  ('williams', 'Williams', 'Atlassian Williams Racing', 'Grove, United Kingdom', 'James Vowles', 'Mercedes', '#1868DB', 148),
  ('alpine', 'Alpine', 'BWT Alpine Formula One Team', 'Enstone, United Kingdom', 'Oliver Oakes', 'Mercedes', '#FF87BC', 94),
  ('racing-bulls', 'Racing Bulls', 'Visa Cash App Racing Bulls F1 Team', 'Faenza, Italy', 'Alan Permane', 'Red Bull Ford', '#6692FF', 78),
  ('haas', 'Haas F1 Team', 'MoneyGram Haas F1 Team', 'Kannapolis, United States', 'Ayao Komatsu', 'Ferrari', '#B6BABD', 62),
  ('audi', 'Audi', 'Audi Revolut F1 Team', 'Hinwil, Switzerland', 'Jonathan Wheatley', 'Audi', '#F50537', 46),
  ('cadillac', 'Cadillac', 'Cadillac Formula 1 Team', 'Fishers, United States', 'Graeme Lowdon', 'Ferrari', '#C9A44C', 28)
on conflict (id) do nothing;

insert into public.drivers (id, number, code, name, nationality, team_id, team_name, points)
values
  ('norris', 1, 'NOR', 'Lando Norris', 'GBR', 'mclaren', 'McLaren', 398),
  ('leclerc', 16, 'LEC', 'Charles Leclerc', 'MON', 'ferrari', 'Ferrari', 389),
  ('verstappen', 3, 'VER', 'Max Verstappen', 'NED', 'red-bull', 'Red Bull Racing', 381),
  ('piastri', 81, 'PIA', 'Oscar Piastri', 'AUS', 'mclaren', 'McLaren', 324),
  ('hamilton', 44, 'HAM', 'Lewis Hamilton', 'GBR', 'ferrari', 'Ferrari', 312),
  ('russell', 63, 'RUS', 'George Russell', 'GBR', 'mercedes', 'Mercedes', 278),
  ('hadjar', 6, 'HAD', 'Isack Hadjar', 'FRA', 'red-bull', 'Red Bull Racing', 213),
  ('antonelli', 12, 'ANT', 'Kimi Antonelli', 'ITA', 'mercedes', 'Mercedes', 208),
  ('alonso', 14, 'ALO', 'Fernando Alonso', 'ESP', 'aston-martin', 'Aston Martin', 164),
  ('sainz', 55, 'SAI', 'Carlos Sainz', 'ESP', 'williams', 'Williams', 102),
  ('stroll', 18, 'STR', 'Lance Stroll', 'CAN', 'aston-martin', 'Aston Martin', 78),
  ('gasly', 10, 'GAS', 'Pierre Gasly', 'FRA', 'alpine', 'Alpine', 68),
  ('lawson', 30, 'LAW', 'Liam Lawson', 'NZL', 'racing-bulls', 'Racing Bulls', 48),
  ('albon', 23, 'ALB', 'Alexander Albon', 'THA', 'williams', 'Williams', 46),
  ('ocon', 31, 'OCO', 'Esteban Ocon', 'FRA', 'haas', 'Haas F1 Team', 38),
  ('hulkenberg', 27, 'HUL', 'Nico Hülkenberg', 'GER', 'audi', 'Audi', 34),
  ('lindblad', 41, 'LIN', 'Arvid Lindblad', 'GBR', 'racing-bulls', 'Racing Bulls', 30),
  ('colapinto', 43, 'COL', 'Franco Colapinto', 'ARG', 'alpine', 'Alpine', 26),
  ('bearman', 87, 'BEA', 'Oliver Bearman', 'GBR', 'haas', 'Haas F1 Team', 24),
  ('perez', 11, 'PER', 'Sergio Pérez', 'MEX', 'cadillac', 'Cadillac', 16),
  ('bortoleto', 5, 'BOR', 'Gabriel Bortoleto', 'BRA', 'audi', 'Audi', 12),
  ('bottas', 77, 'BOT', 'Valtteri Bottas', 'FIN', 'cadillac', 'Cadillac', 12)
on conflict (id) do nothing;

insert into public.circuits (id, name, country, city, length_km, laps, lap_record, latitude, longitude)
values
  ('albert-park', 'Albert Park Circuit', 'Australia', 'Melbourne', 5.278, 58, '1:19.813 (C. Leclerc, 2024)', -37.8497, 144.9680),
  ('yas-marina', 'Yas Marina Circuit', 'United Arab Emirates', 'Abu Dhabi', 5.281, 58, '1:25.637 (K. Magnussen, 2024)', 24.4672, 54.6031),
  ('suzuka', 'Suzuka International Racing Course', 'Japan', 'Suzuka', 5.807, 53, '1:30.965 (K. Antonelli, 2025)', 34.8431, 136.5407),
  ('monaco', 'Circuit de Monaco', 'Monaco', 'Monte Carlo', 3.337, 78, '1:12.909 (L. Hamilton, 2021)', 43.7347, 7.4206),
  ('silverstone', 'Silverstone Circuit', 'United Kingdom', 'Silverstone', 5.891, 52, '1:27.097 (M. Verstappen, 2020)', 52.0786, -1.0169),
  ('spa', 'Circuit de Spa-Francorchamps', 'Belgium', 'Stavelot', 7.004, 44, '1:44.701 (S. Perez, 2024)', 50.4372, 5.9714),
  ('monza', 'Autodromo Nazionale Monza', 'Italy', 'Monza', 5.793, 53, '1:21.046 (R. Barrichello, 2004)', 45.6156, 9.2811),
  ('interlagos', 'Autódromo José Carlos Pace', 'Brazil', 'São Paulo', 4.309, 71, '1:10.540 (V. Bottas, 2018)', -23.7036, -46.6997),
  ('las-vegas', 'Las Vegas Strip Circuit', 'United States', 'Las Vegas', 6.201, 50, '1:34.876 (L. Norris, 2024)', 36.1147, -115.1728),
  ('lusail', 'Lusail International Circuit', 'Qatar', 'Lusail', 5.419, 57, '1:22.384 (L. Norris, 2024)', 25.4900, 51.4542)
on conflict (id) do nothing;

insert into public.races (id, season, round, name, circuit_id, circuit_name, country, race_date, status)
values
  ('r01-australia', 2026, 1, 'Australian Grand Prix', 'albert-park', 'Albert Park Circuit', 'Australia', '2026-03-08', 'completed'),
  ('r03-japan', 2026, 3, 'Japanese Grand Prix', 'suzuka', 'Suzuka International Racing Course', 'Japan', '2026-03-29', 'completed'),
  ('r08-monaco', 2026, 8, 'Monaco Grand Prix', 'monaco', 'Circuit de Monaco', 'Monaco', '2026-06-07', 'completed'),
  ('r11-britain', 2026, 11, 'British Grand Prix', 'silverstone', 'Silverstone Circuit', 'United Kingdom', '2026-07-05', 'completed'),
  ('r12-belgium', 2026, 12, 'Belgian Grand Prix', 'spa', 'Circuit de Spa-Francorchamps', 'Belgium', '2026-07-19', 'completed'),
  ('r15-italy', 2026, 15, 'Italian Grand Prix', 'monza', 'Autodromo Nazionale Monza', 'Italy', '2026-09-06', 'completed'),
  ('r21-brazil', 2026, 21, 'São Paulo Grand Prix', 'interlagos', 'Autódromo José Carlos Pace', 'Brazil', '2026-11-08', 'completed'),
  ('r22-las-vegas', 2026, 22, 'Las Vegas Grand Prix', 'las-vegas', 'Las Vegas Strip Circuit', 'United States', '2026-11-22', 'completed'),
  ('r23-qatar', 2026, 23, 'Qatar Grand Prix', 'lusail', 'Lusail International Circuit', 'Qatar', '2026-11-29', 'completed'),
  ('r24-abu-dhabi', 2026, 24, 'Abu Dhabi Grand Prix', 'yas-marina', 'Yas Marina Circuit', 'United Arab Emirates', '2026-12-13', 'upcoming')
on conflict (id) do nothing;
