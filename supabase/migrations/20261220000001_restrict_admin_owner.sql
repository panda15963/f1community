-- Restrict `admin` role exclusively to the single owner account (seok7521@gmail.com).
-- Prevents any other user from escalating `public.profiles.role` via client API calls.

create or replace function public.enforce_owner_admin_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
begin
  select lower(u.email)
    into v_email
    from auth.users u
   where u.id = new.id;

  if v_email = 'seok7521@gmail.com' then
    new.role := 'admin';
  else
    new.role := 'user';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_owner_admin_role on public.profiles;
create trigger trg_enforce_owner_admin_role
before insert or update on public.profiles
for each row
execute function public.enforce_owner_admin_role();

-- Normalize existing profile rows immediately
update public.profiles p
   set role = case
     when exists (
       select 1
         from auth.users u
        where u.id = p.id
          and lower(u.email) = 'seok7521@gmail.com'
     ) then 'admin'
     else 'user'
   end;

-- Extended admin RLS policies (merged cleanly to avoid multiple_permissive_policies warnings)
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Users or admin update profiles" on public.profiles;
create policy "Users or admin update profiles"
  on public.profiles
  for update
  using (
    (select auth.uid()) = id
    or exists (
      select 1 from public.profiles p
       where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

drop policy if exists "Author delete own comments" on public.comments;
drop policy if exists "Author or admin delete comments" on public.comments;
create policy "Author or admin delete comments"
  on public.comments
  for delete
  using (
    (select auth.uid()) = author_id
    or exists (
      select 1 from public.profiles p
       where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

drop policy if exists "Authenticated update own prediction" on public.race_predictions;
drop policy if exists "Author or admin update predictions" on public.race_predictions;
create policy "Author or admin update predictions"
  on public.race_predictions
  for update
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles p
       where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

drop policy if exists "Admin read push subscriptions" on public.push_subscriptions;
create policy "Admin read push subscriptions"
  on public.push_subscriptions
  for select
  using (
    exists (
      select 1 from public.profiles p
       where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );
