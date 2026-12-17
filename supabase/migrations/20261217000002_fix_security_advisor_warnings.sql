-- =============================================================================
-- Fix all SQL-solvable Supabase Security Advisor warnings:
--   1. rls_policy_always_true (public.push_subscriptions)
--   2. anon_security_definer_function_executable (0028)
--   3. authenticated_security_definer_function_executable (0029)
-- =============================================================================

-- 1. Tighten push_subscriptions INSERT policy (remove WITH CHECK (true))
drop policy if exists "Anyone can register push subscription" on public.push_subscriptions;
create policy "Anyone can register push subscription"
  on public.push_subscriptions for insert
  to anon, authenticated
  with check (
    char_length(trim(endpoint)) > 0
    and char_length(trim(p256dh)) > 0
    and char_length(trim(auth)) > 0
    and (user_id is null or user_id = auth.uid())
  );

drop policy if exists "Users manage own push subscriptions" on public.push_subscriptions;
create policy "Users manage own push subscriptions"
  on public.push_subscriptions for update
  to anon, authenticated
  using (auth.uid() = user_id or user_id is null)
  with check (
    char_length(trim(endpoint)) > 0
    and (user_id is null or user_id = auth.uid())
  );

-- 2. Revoke direct API/RPC execution from internal SECURITY DEFINER trigger functions
--    (Triggers still run automatically as the function owner.)
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.sync_post_like_count() from public, anon, authenticated;
revoke all on function public.sync_post_comment_count() from public, anon, authenticated;

do $$
begin
  revoke all on function public.rls_auto_enable() from public, anon, authenticated;
exception when undefined_function then null;
end $$;

-- 3. Convert is_nickname_available to SECURITY INVOKER
--    (public.profiles already has a public SELECT policy, so SECURITY DEFINER is unnecessary.)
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

grant execute on function public.is_nickname_available(text) to anon, authenticated;

-- 4. Convert increment_post_view to SECURITY INVOKER via post_views + locked trigger
create table if not exists public.post_views (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists idx_post_views_post_id on public.post_views (post_id);

alter table public.post_views enable row level security;

drop policy if exists "Record view for existing post" on public.post_views;
create policy "Record view for existing post"
  on public.post_views for insert
  to anon, authenticated
  with check (
    exists (select 1 from public.posts p where p.id = post_id)
  );

grant insert on public.post_views to anon, authenticated;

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

revoke all on function public.sync_post_view_count() from public, anon, authenticated;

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
  -- Ignore non-existent or seed post IDs
  null;
end;
$$;

grant execute on function public.increment_post_view(uuid) to anon, authenticated;
