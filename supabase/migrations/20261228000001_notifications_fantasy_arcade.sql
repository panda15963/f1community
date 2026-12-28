-- Idempotent migration for Platform Notification Preferences (App Phone / Web Email),
-- F1 Fantasy Rosters, and Arcade High Scores.

create table if not exists public.user_notification_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  enabled boolean not null default true,
  qualifying_30m boolean not null default true,
  sprint_30m boolean not null default true,
  race_30m boolean not null default true,
  community_alerts boolean not null default true,
  lead_minutes integer not null default 30,
  updated_at timestamptz not null default now()
);

alter table public.user_notification_preferences enable row level security;

drop policy if exists "Users read own notification prefs" on public.user_notification_preferences;
create policy "Users read own notification prefs"
  on public.user_notification_preferences
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users upsert own notification prefs" on public.user_notification_preferences;
create policy "Users upsert own notification prefs"
  on public.user_notification_preferences
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.fantasy_rosters (
  user_id uuid primary key references auth.users (id) on delete cascade,
  team_name text not null default 'My Paddock Racing',
  driver_ids text[] not null default '{}',
  team_ids text[] not null default '{}',
  turbo_driver_id text,
  active_chip text not null default 'none',
  total_points integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.fantasy_rosters enable row level security;

drop policy if exists "Public read fantasy rosters" on public.fantasy_rosters;
create policy "Public read fantasy rosters"
  on public.fantasy_rosters
  for select
  using (true);

drop policy if exists "Users manage own fantasy roster" on public.fantasy_rosters;
create policy "Users manage own fantasy roster"
  on public.fantasy_rosters
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.arcade_scores (
  user_id uuid primary key references auth.users (id) on delete cascade,
  best_reaction_ms integer,
  best_quiz_pct integer,
  updated_at timestamptz not null default now()
);

alter table public.arcade_scores enable row level security;

drop policy if exists "Public read arcade scores" on public.arcade_scores;
create policy "Public read arcade scores"
  on public.arcade_scores
  for select
  using (true);

drop policy if exists "Users manage own arcade scores" on public.arcade_scores;
create policy "Users manage own arcade scores"
  on public.arcade_scores
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
