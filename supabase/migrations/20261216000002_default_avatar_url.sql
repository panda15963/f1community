-- Set default F1 logo avatar_url for new signups and backfill existing null rows

alter table public.profiles
  alter column avatar_url set default '/icons/f1-app-icon.svg';

update public.profiles
set avatar_url = '/icons/f1-app-icon.svg'
where avatar_url is null or trim(avatar_url) = '';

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
