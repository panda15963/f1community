-- Support Web3 (Ethereum / Solana) wallet signups with clean shortened wallet nicknames

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  wallet_addr text;
  base_nick text;
  fav_team text;
  user_avatar text;
begin
  wallet_addr := coalesce(
    nullif(trim(new.raw_user_meta_data -> 'custom_claims' ->> 'address'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'address'), '')
  );

  base_nick := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'nickname'), ''),
    case
      when wallet_addr is not null and length(wallet_addr) > 10
        then left(wallet_addr, 6) || '…' || right(wallet_addr, 4)
      when wallet_addr is not null
        then wallet_addr
      else null
    end,
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'driver'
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

-- Sync public.profiles.email when a Web3-only user later links an email or OAuth account
create or replace function public.sync_profile_email_from_auth()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is not null and trim(new.email) <> '' and new.email is distinct from old.email then
    update public.profiles
    set email = new.email,
        updated_at = now()
    where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row execute function public.sync_profile_email_from_auth();
