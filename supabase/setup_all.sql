-- =============================================================================
-- F1 Community — Idempotent All-in-One Supabase Setup SQL
-- Safe to run in Supabase Dashboard -> SQL Editor even if some tables exist.
-- Includes: Tables, Indexes, Triggers, RPCs, RLS Policies, Realtime, Grants, Seed
-- =============================================================================

-- 1. Tables
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  nickname text not null,
  avatar_url text default '/icons/f1-app-icon.svg',
  favorite_team_id text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  alter column avatar_url set default '/icons/f1-app-icon.svg';

alter table public.profiles
  add column if not exists plan text not null default 'free' check (plan in ('free', 'pro', 'vip')),
  add column if not exists plan_billing_cycle text not null default 'monthly' check (plan_billing_cycle in ('monthly', 'yearly')),
  add column if not exists plan_updated_at timestamptz;

update public.profiles
set avatar_url = '/icons/f1-app-icon.svg'
where avatar_url is null or trim(avatar_url) = '';

create table if not exists public.teams (
  id text primary key,
  name text not null,
  full_name text not null,
  base text not null,
  team_principal text not null,
  power_unit text not null,
  color_hex text not null,
  points integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.drivers (
  id text primary key,
  number integer not null,
  code text not null,
  name text not null,
  nationality text not null,
  team_id text not null references public.teams (id) on update cascade,
  team_name text not null,
  points integer not null default 0,
  image_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.circuits (
  id text primary key,
  name text not null,
  country text not null,
  city text not null,
  length_km numeric(6, 3) not null,
  laps integer not null,
  lap_record text,
  latitude numeric(8, 4),
  longitude numeric(8, 4)
);

alter table public.circuits
  add column if not exists latitude numeric(8, 4),
  add column if not exists longitude numeric(8, 4);

create table if not exists public.races (
  id text primary key,
  season integer not null,
  round integer not null,
  name text not null,
  circuit_id text not null references public.circuits (id) on update cascade,
  circuit_name text not null,
  country text not null,
  race_date date not null,
  status text not null default 'upcoming' check (status in ('upcoming', 'live', 'completed')),
  unique (season, round)
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 2),
  content text not null check (char_length(trim(content)) >= 5),
  category text not null default 'general' check (category in ('general', 'race', 'news', 'tech')),
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null,
  author_team_id text,
  is_pinned boolean not null default false,
  view_count integer not null default 0,
  like_count integer not null default 0,
  comment_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.posts
  add column if not exists is_pinned boolean not null default false,
  add column if not exists author_team_id text;

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null,
  author_team_id text,
  content text not null check (char_length(trim(content)) >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.comments
  add column if not exists author_team_id text;

create table if not exists public.post_likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.post_views (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.race_predictions (
  id uuid primary key default gen_random_uuid(),
  race_id text not null references public.races (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  user_nickname text not null,
  favorite_team_id text,
  pole_driver_id text not null,
  p1_driver_id text not null,
  p2_driver_id text not null,
  p3_driver_id text not null,
  fastest_lap_driver_id text not null,
  points_awarded integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (race_id, user_id)
);

create table if not exists public.live_chat_messages (
  id uuid primary key default gen_random_uuid(),
  room_id text not null default 'global-race-weekend',
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null,
  author_team_id text,
  content text not null check (char_length(trim(content)) >= 1 and char_length(content) <= 400),
  created_at timestamptz not null default now()
);

-- 2. Indexes
create unique index if not exists idx_profiles_nickname_lower on public.profiles (lower(nickname));
create index if not exists idx_posts_category_created on public.posts (category, created_at desc);
create index if not exists idx_comments_post_id on public.comments (post_id, created_at asc);
create index if not exists idx_races_season_round on public.races (season, round asc);
create index if not exists idx_drivers_points on public.drivers (points desc);
create index if not exists idx_teams_points on public.teams (points desc);
create index if not exists idx_predictions_race on public.race_predictions (race_id);
create index if not exists idx_predictions_points on public.race_predictions (points_awarded desc);
create index if not exists idx_live_chat_room_created on public.live_chat_messages (room_id, created_at desc);

-- 3. Functions & Triggers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_nick text;
  fav_team text;
  user_avatar text;
begin
  base_nick := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'nickname'), ''),
    split_part(coalesce(new.email, 'driver'), '@', 1)
  );
  fav_team := nullif(trim(new.raw_user_meta_data ->> 'favorite_team_id'), '');
  user_avatar := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''),
    '/icons/f1-app-icon.svg'
  );

  insert into public.profiles (id, email, nickname, avatar_url, favorite_team_id)
  values (new.id, coalesce(new.email, ''), base_nick, user_avatar, fav_team)
  on conflict (id) do update
    set nickname = excluded.nickname,
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url, '/icons/f1-app-icon.svg'),
        favorite_team_id = coalesce(excluded.favorite_team_id, public.profiles.favorite_team_id),
        updated_at = now();

  return new;
exception
  when unique_violation then
    insert into public.profiles (id, email, nickname, avatar_url, favorite_team_id)
    values (
      new.id,
      coalesce(new.email, ''),
      base_nick || '_' || left(replace(new.id::text, '-', ''), 4),
      user_avatar,
      fav_team
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.sync_post_like_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set like_count = like_count + 1 where id = new.post_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts set like_count = greatest(like_count - 1, 0) where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists on_post_like_changed on public.post_likes;
create trigger on_post_like_changed
  after insert or delete on public.post_likes
  for each row execute function public.sync_post_like_count();

create or replace function public.sync_post_comment_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set comment_count = comment_count + 1 where id = new.post_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts set comment_count = greatest(comment_count - 1, 0) where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists on_comment_changed on public.comments;
create trigger on_comment_changed
  after insert or delete on public.comments
  for each row execute function public.sync_post_comment_count();

create or replace function public.sync_post_view_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.posts
  set view_count = view_count + 1
  where id = new.post_id;
  return new;
end;
$$;

drop trigger if exists on_post_view_inserted on public.post_views;
create trigger on_post_view_inserted
  after insert on public.post_views
  for each row execute function public.sync_post_view_count();

create or replace function public.increment_post_view(target_post_id uuid)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  insert into public.post_views (post_id) values (target_post_id);
exception when foreign_key_violation then
  null;
end;
$$;

create or replace function public.is_nickname_available(candidate text)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select not exists (
    select 1
    from public.profiles
    where lower(nickname) = lower(trim(candidate))
  );
$$;

-- Revoke RPC execution from internal SECURITY DEFINER trigger functions
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.sync_post_like_count() from public, anon, authenticated;
revoke all on function public.sync_post_comment_count() from public, anon, authenticated;
revoke all on function public.sync_post_view_count() from public, anon, authenticated;

do $$
begin
  revoke all on function public.rls_auto_enable() from public, anon, authenticated;
exception when undefined_function then null;
end $$;

-- 4. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.drivers enable row level security;
alter table public.circuits enable row level security;
alter table public.races enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_views enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.race_predictions enable row level security;
alter table public.live_chat_messages enable row level security;

drop policy if exists "Public read profiles" on public.profiles;
create policy "Public read profiles" on public.profiles for select using (true);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Public read teams" on public.teams;
create policy "Public read teams" on public.teams for select using (true);
drop policy if exists "Admin update teams" on public.teams;
create policy "Admin update teams" on public.teams for update to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "Public read drivers" on public.drivers;
create policy "Public read drivers" on public.drivers for select using (true);
drop policy if exists "Admin update drivers" on public.drivers;
create policy "Admin update drivers" on public.drivers for update to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "Public read circuits" on public.circuits;
create policy "Public read circuits" on public.circuits for select using (true);

drop policy if exists "Public read races" on public.races;
create policy "Public read races" on public.races for select using (true);
drop policy if exists "Admin update races" on public.races;
create policy "Admin update races" on public.races for update to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "Public read posts" on public.posts;
create policy "Public read posts" on public.posts for select using (true);
drop policy if exists "Authenticated insert posts" on public.posts;
create policy "Authenticated insert posts" on public.posts for insert to authenticated with check ((select auth.uid()) = author_id);
drop policy if exists "Author update own posts" on public.posts;
drop policy if exists "Admin update any post" on public.posts;
drop policy if exists "Author or admin update posts" on public.posts;
create policy "Author or admin update posts" on public.posts for update to authenticated using (
  (select auth.uid()) = author_id
  or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);
drop policy if exists "Author delete own posts" on public.posts;
drop policy if exists "Admin delete any post" on public.posts;
drop policy if exists "Author or admin delete posts" on public.posts;
create policy "Author or admin delete posts" on public.posts for delete to authenticated using (
  (select auth.uid()) = author_id
  or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

drop policy if exists "Public read comments" on public.comments;
create policy "Public read comments" on public.comments for select using (true);
drop policy if exists "Authenticated insert comments" on public.comments;
create policy "Authenticated insert comments" on public.comments for insert to authenticated with check ((select auth.uid()) = author_id);
drop policy if exists "Author delete own comments" on public.comments;
create policy "Author delete own comments" on public.comments for delete to authenticated using ((select auth.uid()) = author_id);

drop policy if exists "Public read post_likes" on public.post_likes;
create policy "Public read post_likes" on public.post_likes for select using (true);
drop policy if exists "Authenticated insert own like" on public.post_likes;
create policy "Authenticated insert own like" on public.post_likes for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Authenticated delete own like" on public.post_likes;
create policy "Authenticated delete own like" on public.post_likes for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Record view for existing post" on public.post_views;
create policy "Record view for existing post" on public.post_views for insert to anon, authenticated with check (
  exists (select 1 from public.posts p where p.id = post_id)
);

drop policy if exists "Anyone can register push subscription" on public.push_subscriptions;
create policy "Anyone can register push subscription" on public.push_subscriptions for insert to anon, authenticated with check (
  char_length(trim(endpoint)) > 0
  and char_length(trim(p256dh)) > 0
  and char_length(trim(auth)) > 0
  and (user_id is null or user_id = (select auth.uid()))
);
drop policy if exists "Users manage own push subscriptions" on public.push_subscriptions;
create policy "Users manage own push subscriptions" on public.push_subscriptions for update to anon, authenticated using ((select auth.uid()) = user_id or user_id is null) with check (
  char_length(trim(endpoint)) > 0
  and (user_id is null or user_id = (select auth.uid()))
);

drop policy if exists "Public read predictions" on public.race_predictions;
create policy "Public read predictions" on public.race_predictions for select using (true);
drop policy if exists "Authenticated upsert own prediction" on public.race_predictions;
create policy "Authenticated upsert own prediction" on public.race_predictions for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Authenticated update own prediction" on public.race_predictions;
create policy "Authenticated update own prediction" on public.race_predictions for update to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Public read live chat" on public.live_chat_messages;
create policy "Public read live chat" on public.live_chat_messages for select using (true);
drop policy if exists "Authenticated insert live chat" on public.live_chat_messages;
create policy "Authenticated insert live chat" on public.live_chat_messages for insert to authenticated with check ((select auth.uid()) = author_id);
drop policy if exists "Author or admin delete live chat" on public.live_chat_messages;
create policy "Author or admin delete live chat" on public.live_chat_messages for delete to authenticated using (
  (select auth.uid()) = author_id
  or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);

-- 5. Realtime Publication
do $$
begin
  alter publication supabase_realtime add table public.live_chat_messages;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.comments;
exception when duplicate_object then null;
end $$;

-- 6. Explicit Table & Function Grants (prevents "permission denied for table ...")
grant usage on schema public to anon, authenticated;

grant select on public.teams, public.drivers, public.circuits, public.races to anon, authenticated;
grant update on public.teams, public.drivers, public.races to authenticated;

grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

grant select on
  public.posts,
  public.comments,
  public.post_likes,
  public.race_predictions,
  public.live_chat_messages
  to anon, authenticated;

grant insert, update, delete on
  public.posts,
  public.comments,
  public.post_likes,
  public.race_predictions,
  public.live_chat_messages
  to authenticated;

grant insert on public.post_views to anon, authenticated;
grant select, insert, update on public.push_subscriptions to anon, authenticated;

grant execute on function public.is_nickname_available(text) to anon, authenticated;
grant execute on function public.increment_post_view(uuid) to anon, authenticated;

-- 6.5 Supabase Storage Bucket for Profile Avatars (max 2MB, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Upload avatars during signup or signed in" on storage.objects;
create policy "Upload avatars during signup or signed in"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'avatars');

drop policy if exists "Authenticated update own avatars" on storage.objects;
create policy "Authenticated update own avatars"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars');

drop policy if exists "Authenticated delete own avatars" on storage.objects;
create policy "Authenticated delete own avatars"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars');

-- 7. 2026 F1 Season Seed Data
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
  ('r01-australia', 2026, 1, 'Australian Grand Prix', 'albert-park', 'Albert Park Circuit', 'Australia', '2026-03-08', 'completed'),
  ('r03-japan', 2026, 3, 'Japanese Grand Prix', 'suzuka', 'Suzuka International Racing Course', 'Japan', '2026-03-29', 'completed'),
  ('r08-monaco', 2026, 8, 'Monaco Grand Prix', 'monaco', 'Circuit de Monaco', 'Monaco', '2026-06-07', 'completed'),
  ('r11-britain', 2026, 11, 'British Grand Prix', 'silverstone', 'Silverstone Circuit', 'United Kingdom', '2026-07-05', 'completed'),
  ('r12-belgium', 2026, 12, 'Belgian Grand Prix', 'spa', 'Circuit de Spa-Francorchamps', 'Belgium', '2026-07-19', 'completed'),
  ('r15-italy', 2026, 15, 'Italian Grand Prix', 'monza', 'Autodromo Nazionale Monza', 'Italy', '2026-09-06', 'completed'),
  ('r21-brazil', 2026, 21, 'São Paulo Grand Prix', 'interlagos', 'Autódromo José Carlos Pace', 'Brazil', '2026-11-08', 'completed'),
  ('r22-las-vegas', 2026, 22, 'Las Vegas Grand Prix', 'las-vegas', 'Las Vegas Strip Circuit', 'United States', '2026-11-22', 'completed'),
  ('r23-qatar', 2026, 23, 'Qatar Grand Prix', 'lusail', 'Lusail International Circuit', 'Qatar', '2026-11-29', 'completed'),
  ('r24-abu-dhabi', 2026, 24, 'Abu Dhabi Grand Prix', 'yas-marina', 'Yas Marina Circuit', 'United Arab Emirates', '2026-12-13', 'completed'),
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
  set status = excluded.status,
      race_date = excluded.race_date;
