-- Extended F1 Community Features:
-- 1. Pinned posts & view counter RPC
-- 2. Race Predictions & Season Leaderboard
-- 3. Live Race Weekend Pit-Wall Chat (Supabase Realtime)

alter table public.posts
  add column if not exists is_pinned boolean not null default false,
  add column if not exists author_team_id text;

alter table public.comments
  add column if not exists author_team_id text;

-- Safe view counter increment RPC
create or replace function public.increment_post_view(target_post_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.posts
  set view_count = view_count + 1
  where id = target_post_id;
end;
$$;

-- Race Predictions Table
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

-- Live Race Chat Messages (Supabase Realtime enabled)
create table if not exists public.live_chat_messages (
  id uuid primary key default gen_random_uuid(),
  room_id text not null default 'global-race-weekend',
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null,
  author_team_id text,
  content text not null check (char_length(trim(content)) >= 1 and char_length(content) <= 400),
  created_at timestamptz not null default now()
);

create index if not exists idx_predictions_race on public.race_predictions (race_id);
create index if not exists idx_predictions_points on public.race_predictions (points_awarded desc);
create index if not exists idx_live_chat_room_created on public.live_chat_messages (room_id, created_at desc);

-- Enable RLS
alter table public.race_predictions enable row level security;
alter table public.live_chat_messages enable row level security;

create policy "Public read predictions" on public.race_predictions for select using (true);
create policy "Authenticated upsert own prediction" on public.race_predictions
  for insert with check (auth.uid() = user_id);
create policy "Authenticated update own prediction" on public.race_predictions
  for update using (auth.uid() = user_id);

create policy "Public read live chat" on public.live_chat_messages for select using (true);
create policy "Authenticated insert live chat" on public.live_chat_messages
  for insert with check (auth.uid() = author_id);
create policy "Author or admin delete live chat" on public.live_chat_messages
  for delete using (
    auth.uid() = author_id
    or exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Admin moderation policies for posts, races, drivers, teams
create policy "Admin update any post" on public.posts
  for update using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
create policy "Admin delete any post" on public.posts
  for delete using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
create policy "Admin update races" on public.races
  for update using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
create policy "Admin update drivers" on public.drivers
  for update using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
create policy "Admin update teams" on public.teams
  for update using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Enable Supabase Realtime for live chat & comments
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
