-- F1 Community Initial Schema, Triggers, and Row Level Security (RLS)
-- Run this migration in Supabase SQL Editor or via `supabase db push`.

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  nickname text not null,
  avatar_url text,
  favorite_team_id text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Teams (Constructors)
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

-- 3. Drivers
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

-- 4. Circuits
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

-- 5. Races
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

-- 6. Community Posts
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 2),
  content text not null check (char_length(trim(content)) >= 5),
  category text not null default 'general' check (category in ('general', 'race', 'news', 'tech')),
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null,
  view_count integer not null default 0,
  like_count integer not null default 0,
  comment_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Comments
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null,
  content text not null check (char_length(trim(content)) >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Post Likes
create table if not exists public.post_likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 9. Web Push Subscriptions
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_posts_category_created on public.posts (category, created_at desc);
create index if not exists idx_comments_post_id on public.comments (post_id, created_at asc);
create index if not exists idx_races_season_round on public.races (season, round asc);
create index if not exists idx_drivers_points on public.drivers (points desc);
create index if not exists idx_teams_points on public.teams (points desc);

-- Auto-create profile row when a new auth.users account signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, nickname)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'nickname'), ''),
      split_part(coalesce(new.email, 'driver'), '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep posts.like_count in sync with post_likes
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

-- Keep posts.comment_count in sync with comments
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

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.drivers enable row level security;
alter table public.circuits enable row level security;
alter table public.races enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_likes enable row level security;
alter table public.push_subscriptions enable row level security;

-- Public read policies
create policy "Public read profiles" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Public read teams" on public.teams for select using (true);
create policy "Public read drivers" on public.drivers for select using (true);
create policy "Public read circuits" on public.circuits for select using (true);
create policy "Public read races" on public.races for select using (true);

create policy "Public read posts" on public.posts for select using (true);
create policy "Authenticated insert posts" on public.posts for insert with check (auth.uid() = author_id);
create policy "Author update own posts" on public.posts for update using (auth.uid() = author_id);
create policy "Author delete own posts" on public.posts for delete using (auth.uid() = author_id);

create policy "Public read comments" on public.comments for select using (true);
create policy "Authenticated insert comments" on public.comments for insert with check (auth.uid() = author_id);
create policy "Author delete own comments" on public.comments for delete using (auth.uid() = author_id);

create policy "Public read post_likes" on public.post_likes for select using (true);
create policy "Authenticated insert own like" on public.post_likes for insert with check (auth.uid() = user_id);
create policy "Authenticated delete own like" on public.post_likes for delete using (auth.uid() = user_id);

create policy "Anyone can register push subscription" on public.push_subscriptions for insert with check (true);
create policy "Users manage own push subscriptions" on public.push_subscriptions for update using (auth.uid() = user_id or user_id is null);
