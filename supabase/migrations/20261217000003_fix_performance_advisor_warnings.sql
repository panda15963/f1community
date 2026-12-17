-- =============================================================================
-- Fix all Supabase Performance Advisor warnings:
--   1. auth_rls_initplan (0003): replace auth.uid() with (select auth.uid())
--   2. multiple_permissive_policies (0006): merge duplicate UPDATE/DELETE policies on public.posts
-- =============================================================================

-- 1. profiles
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 2. teams
drop policy if exists "Admin update teams" on public.teams;
create policy "Admin update teams"
  on public.teams for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

-- 3. drivers
drop policy if exists "Admin update drivers" on public.drivers;
create policy "Admin update drivers"
  on public.drivers for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

-- 4. races
drop policy if exists "Admin update races" on public.races;
create policy "Admin update races"
  on public.races for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

-- 5. posts (also resolves multiple_permissive_policies by merging author + admin policies)
drop policy if exists "Authenticated insert posts" on public.posts;
create policy "Authenticated insert posts"
  on public.posts for insert
  to authenticated
  with check ((select auth.uid()) = author_id);

drop policy if exists "Author update own posts" on public.posts;
drop policy if exists "Admin update any post" on public.posts;
drop policy if exists "Author or admin update posts" on public.posts;
create policy "Author or admin update posts"
  on public.posts for update
  to authenticated
  using (
    (select auth.uid()) = author_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

drop policy if exists "Author delete own posts" on public.posts;
drop policy if exists "Admin delete any post" on public.posts;
drop policy if exists "Author or admin delete posts" on public.posts;
create policy "Author or admin delete posts"
  on public.posts for delete
  to authenticated
  using (
    (select auth.uid()) = author_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

-- 6. comments
drop policy if exists "Authenticated insert comments" on public.comments;
create policy "Authenticated insert comments"
  on public.comments for insert
  to authenticated
  with check ((select auth.uid()) = author_id);

drop policy if exists "Author delete own comments" on public.comments;
create policy "Author delete own comments"
  on public.comments for delete
  to authenticated
  using ((select auth.uid()) = author_id);

-- 7. post_likes
drop policy if exists "Authenticated insert own like" on public.post_likes;
create policy "Authenticated insert own like"
  on public.post_likes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Authenticated delete own like" on public.post_likes;
create policy "Authenticated delete own like"
  on public.post_likes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 8. race_predictions
drop policy if exists "Authenticated upsert own prediction" on public.race_predictions;
create policy "Authenticated upsert own prediction"
  on public.race_predictions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Authenticated update own prediction" on public.race_predictions;
create policy "Authenticated update own prediction"
  on public.race_predictions for update
  to authenticated
  using ((select auth.uid()) = user_id);

-- 9. live_chat_messages
drop policy if exists "Authenticated insert live chat" on public.live_chat_messages;
create policy "Authenticated insert live chat"
  on public.live_chat_messages for insert
  to authenticated
  with check ((select auth.uid()) = author_id);

drop policy if exists "Author or admin delete live chat" on public.live_chat_messages;
create policy "Author or admin delete live chat"
  on public.live_chat_messages for delete
  to authenticated
  using (
    (select auth.uid()) = author_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

-- 10. push_subscriptions
drop policy if exists "Anyone can register push subscription" on public.push_subscriptions;
create policy "Anyone can register push subscription"
  on public.push_subscriptions for insert
  to anon, authenticated
  with check (
    char_length(trim(endpoint)) > 0
    and char_length(trim(p256dh)) > 0
    and char_length(trim(auth)) > 0
    and (user_id is null or user_id = (select auth.uid()))
  );

drop policy if exists "Users manage own push subscriptions" on public.push_subscriptions;
create policy "Users manage own push subscriptions"
  on public.push_subscriptions for update
  to anon, authenticated
  using ((select auth.uid()) = user_id or user_id is null)
  with check (
    char_length(trim(endpoint)) > 0
    and (user_id is null or user_id = (select auth.uid()))
  );
