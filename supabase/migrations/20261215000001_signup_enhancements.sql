-- Signup Enhancements:
-- 1. Copy favorite_team_id from auth.users metadata into public.profiles on signup
-- 2. Case-insensitive nickname uniqueness & safe RPC for real-time availability checks

create unique index if not exists idx_profiles_nickname_lower
  on public.profiles (lower(nickname));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_nick text;
  fav_team text;
begin
  base_nick := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'nickname'), ''),
    split_part(coalesce(new.email, 'driver'), '@', 1)
  );
  fav_team := nullif(trim(new.raw_user_meta_data ->> 'favorite_team_id'), '');

  insert into public.profiles (id, email, nickname, favorite_team_id)
  values (
    new.id,
    coalesce(new.email, ''),
    base_nick,
    fav_team
  )
  on conflict (id) do update
    set nickname = excluded.nickname,
        favorite_team_id = coalesce(excluded.favorite_team_id, public.profiles.favorite_team_id),
        updated_at = now();

  return new;
exception
  when unique_violation then
    -- Append short suffix if nickname collided concurrently
    insert into public.profiles (id, email, nickname, favorite_team_id)
    values (
      new.id,
      coalesce(new.email, ''),
      base_nick || '_' || left(replace(new.id::text, '-', ''), 4),
      fav_team
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

create or replace function public.is_nickname_available(candidate text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (
    select 1
    from public.profiles
    where lower(nickname) = lower(trim(candidate))
  );
$$;

grant execute on function public.is_nickname_available(text) to anon, authenticated;
