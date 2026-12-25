-- ============================================================================
-- Community Engagement & Fan Voting Migration:
-- 1. posts.image_url + post-images Storage bucket (5MB max, public read)
-- 2. dotd_votes (Driver of the Day 1-vote-per-race fan poll)
-- 3. post_bookmarks (Saved posts per user)
-- 4. notifications + trigger notifying post authors on new comments
-- ============================================================================

-- 1. Post Image Support
alter table public.posts
  add column if not exists image_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'post-images',
  'post-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read post images" on storage.objects;
create policy "Public read post images"
  on storage.objects for select
  using (bucket_id = 'post-images');

drop policy if exists "Authenticated upload post images" on storage.objects;
create policy "Authenticated upload post images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Authenticated delete own post images" on storage.objects;
create policy "Authenticated delete own post images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 2. Driver of the Day (DOTD) Fan Voting
create table if not exists public.dotd_votes (
  race_id text not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  driver_id text not null,
  updated_at timestamptz not null default now(),
  primary key (race_id, user_id)
);

create index if not exists idx_dotd_votes_race on public.dotd_votes (race_id);

alter table public.dotd_votes enable row level security;
grant select on table public.dotd_votes to anon, authenticated;
grant insert, update, delete on table public.dotd_votes to authenticated;

drop policy if exists "Public read dotd votes" on public.dotd_votes;
create policy "Public read dotd votes"
  on public.dotd_votes for select using (true);

drop policy if exists "Authenticated upsert own dotd vote" on public.dotd_votes;
create policy "Authenticated upsert own dotd vote"
  on public.dotd_votes for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Authenticated update own dotd vote" on public.dotd_votes;
create policy "Authenticated update own dotd vote"
  on public.dotd_votes for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- 3. Post Bookmarks
create table if not exists public.post_bookmarks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create index if not exists idx_post_bookmarks_user_created
  on public.post_bookmarks (user_id, created_at desc);

alter table public.post_bookmarks enable row level security;
grant select, insert, delete on table public.post_bookmarks to authenticated;

drop policy if exists "Users read own bookmarks" on public.post_bookmarks;
create policy "Users read own bookmarks"
  on public.post_bookmarks for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users add own bookmarks" on public.post_bookmarks;
create policy "Users add own bookmarks"
  on public.post_bookmarks for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Users delete own bookmarks" on public.post_bookmarks;
create policy "Users delete own bookmarks"
  on public.post_bookmarks for delete to authenticated
  using (user_id = (select auth.uid()));

-- 4. User Notifications (comment replies & community alerts)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null default 'comment' check (type in ('comment', 'like', 'system')),
  actor_name text not null,
  title text not null,
  link text not null default '/community',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_created
  on public.notifications (user_id, is_read, created_at desc);

alter table public.notifications enable row level security;
grant select, update, delete on table public.notifications to authenticated;

drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications"
  on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications"
  on public.notifications for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Users delete own notifications" on public.notifications;
create policy "Users delete own notifications"
  on public.notifications for delete to authenticated
  using (user_id = (select auth.uid()));

-- Automatically notify post author when someone comments on their post
create or replace function public.notify_post_author_on_comment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  post_owner uuid;
  post_title text;
begin
  select author_id, title into post_owner, post_title
  from public.posts
  where id = new.post_id;

  if post_owner is not null and (new.author_id is null or post_owner <> new.author_id) then
    insert into public.notifications (user_id, type, actor_name, title, link)
    values (
      post_owner,
      'comment',
      new.author_name,
      left(coalesce(post_title, 'Community Post'), 80),
      '/community/' || new.post_id::text
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_notify_post_author_on_comment on public.comments;
create trigger trg_notify_post_author_on_comment
  after insert on public.comments
  for each row execute function public.notify_post_author_on_comment();
