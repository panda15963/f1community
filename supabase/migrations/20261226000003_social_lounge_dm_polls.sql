-- ============================================================================
-- Social & Communication Upgrade Migration:
-- 1. Threaded comment replies (comments.parent_id) + @mention & reply alerts
-- 2. Public user profile RPCs (safe, no email/wallet exposure)
-- 3. 1:1 Direct Messages (direct_messages) with strict RLS + DM notifications
-- 4. Live DB-backed Community Fan Polls (community_polls + community_poll_votes)
-- ============================================================================

-- 0. Ensure prerequisite columns/tables exist on older Supabase instances
alter table public.profiles
  add column if not exists avatar_url text default '/icons/f1-app-icon.svg',
  add column if not exists favorite_team_id text,
  add column if not exists role text not null default 'user',
  add column if not exists plan text not null default 'free',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null default 'comment',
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

-- 1. Threaded Comment Replies
alter table public.comments
  add column if not exists parent_id uuid references public.comments (id) on delete cascade;

create index if not exists idx_comments_parent_id
  on public.comments (parent_id);

-- Expand notifications.type to cover reply, mention, and dm
alter table public.notifications
  drop constraint if exists notifications_type_check;

alter table public.notifications
  add constraint notifications_type_check
  check (type in ('comment', 'reply', 'mention', 'dm', 'like', 'system'));

-- Upgrade comment notification trigger: post owner + parent comment owner + @mentions
create or replace function public.notify_post_author_on_comment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  post_owner uuid;
  post_title text;
  parent_owner uuid;
  notified_ids uuid[] := array[]::uuid[];
  mention_match text[];
  mention_handle text;
  mentioned_user uuid;
  mention_count int := 0;
begin
  select author_id, title into post_owner, post_title
  from public.posts
  where id = new.post_id;

  -- 1) Notify parent comment author if this is a reply
  if new.parent_id is not null then
    select author_id into parent_owner
    from public.comments
    where id = new.parent_id;

    if parent_owner is not null and (new.author_id is null or parent_owner <> new.author_id) then
      insert into public.notifications (user_id, type, actor_name, title, link)
      values (
        parent_owner,
        'reply',
        new.author_name,
        left(coalesce(post_title, 'Community Post'), 80),
        '/community/' || new.post_id::text
      );
      notified_ids := array_append(notified_ids, parent_owner);
    end if;
  end if;

  -- 2) Notify post author (if not self and not already notified as parent_owner)
  if post_owner is not null
     and (new.author_id is null or post_owner <> new.author_id)
     and not (post_owner = any(notified_ids)) then
    insert into public.notifications (user_id, type, actor_name, title, link)
    values (
      post_owner,
      'comment',
      new.author_name,
      left(coalesce(post_title, 'Community Post'), 80),
      '/community/' || new.post_id::text
    );
    notified_ids := array_append(notified_ids, post_owner);
  end if;

  -- 3) Notify up to 5 @mentioned users by nickname
  for mention_match in
    select regexp_matches(new.content, '@([A-Za-z0-9가-힣._-]{2,24})', 'g')
  loop
    exit when mention_count >= 5;
    mention_handle := lower(mention_match[1]);

    select p.id into mentioned_user
    from public.profiles p
    where lower(p.nickname) = mention_handle
    limit 1;

    if mentioned_user is not null
       and (new.author_id is null or mentioned_user <> new.author_id)
       and not (mentioned_user = any(notified_ids)) then
      insert into public.notifications (user_id, type, actor_name, title, link)
      values (
        mentioned_user,
        'mention',
        new.author_name,
        left(new.content, 80),
        '/community/' || new.post_id::text
      );
      notified_ids := array_append(notified_ids, mentioned_user);
      mention_count := mention_count + 1;
    end if;
  end loop;

  return new;
end;
$$;

drop trigger if exists trg_notify_post_author_on_comment on public.comments;
create trigger trg_notify_post_author_on_comment
  after insert on public.comments
  for each row execute function public.notify_post_author_on_comment();

-- 2. Safe Public User Profile RPCs (never exposes email or wallet address)
create or replace function public.get_public_profile(target_user_id uuid)
returns table (
  id uuid,
  nickname text,
  avatar_url text,
  favorite_team_id text,
  role text,
  plan text,
  created_at timestamptz,
  post_count bigint,
  comment_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    p.nickname,
    p.avatar_url,
    p.favorite_team_id,
    p.role,
    p.plan,
    p.created_at,
    (select count(*) from public.posts po where po.author_id = p.id) as post_count,
    (select count(*) from public.comments co where co.author_id = p.id) as comment_count
  from public.profiles p
  where p.id = target_user_id
  limit 1;
$$;

grant execute on function public.get_public_profile(uuid) to anon, authenticated;

create or replace function public.search_public_profiles(query_text text default '')
returns table (
  id uuid,
  nickname text,
  avatar_url text,
  favorite_team_id text,
  plan text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    p.nickname,
    p.avatar_url,
    p.favorite_team_id,
    p.plan
  from public.profiles p
  where trim(coalesce(query_text, '')) = ''
     or p.nickname ilike '%' || replace(replace(replace(trim(query_text), '\', '\\'), '%', '\%'), '_', '\_') || '%' escape '\'
  order by p.updated_at desc
  limit 12;
$$;

grant execute on function public.search_public_profiles(text) to authenticated;

-- 3. 1:1 Direct Messages (DM)
create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  sender_name text not null,
  sender_team_id text,
  recipient_name text not null,
  recipient_team_id text,
  content text not null check (char_length(trim(content)) between 1 and 1000),
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  constraint direct_messages_no_self check (sender_id <> recipient_id)
);

create index if not exists idx_dm_sender_created
  on public.direct_messages (sender_id, created_at desc);

create index if not exists idx_dm_recipient_created
  on public.direct_messages (recipient_id, is_read, created_at desc);

alter table public.direct_messages enable row level security;
grant select, insert, update, delete on table public.direct_messages to authenticated;

drop policy if exists "Participants read own direct messages" on public.direct_messages;
create policy "Participants read own direct messages"
  on public.direct_messages for select to authenticated
  using (
    sender_id = (select auth.uid())
    or recipient_id = (select auth.uid())
  );

drop policy if exists "Authenticated send direct messages as self" on public.direct_messages;
create policy "Authenticated send direct messages as self"
  on public.direct_messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and sender_id <> recipient_id
  );

drop policy if exists "Recipients mark direct messages read" on public.direct_messages;
create policy "Recipients mark direct messages read"
  on public.direct_messages for update to authenticated
  using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()));

drop policy if exists "Senders delete own direct messages" on public.direct_messages;
create policy "Senders delete own direct messages"
  on public.direct_messages for delete to authenticated
  using (sender_id = (select auth.uid()));

create or replace function public.notify_recipient_on_dm()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (user_id, type, actor_name, title, link)
  values (
    new.recipient_id,
    'dm',
    new.sender_name,
    left(new.content, 80),
    '/lounge?tab=dm&to=' || new.sender_id::text
  );
  return new;
end;
$$;

drop trigger if exists trg_notify_recipient_on_dm on public.direct_messages;
create trigger trg_notify_recipient_on_dm
  after insert on public.direct_messages
  for each row execute function public.notify_recipient_on_dm();

-- 4. Live DB-backed Community Fan Polls
create table if not exists public.community_polls (
  id text primary key,
  question_ko text not null,
  question_en text not null,
  options jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.community_poll_votes (
  poll_id text not null references public.community_polls (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  option_id text not null,
  updated_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

create index if not exists idx_community_poll_votes_poll
  on public.community_poll_votes (poll_id);

alter table public.community_polls enable row level security;
alter table public.community_poll_votes enable row level security;

grant select on table public.community_polls to anon, authenticated;
grant select on table public.community_poll_votes to anon, authenticated;
grant insert, update, delete on table public.community_poll_votes to authenticated;

drop policy if exists "Public read community polls" on public.community_polls;
create policy "Public read community polls"
  on public.community_polls for select using (true);

drop policy if exists "Public read community poll votes" on public.community_poll_votes;
create policy "Public read community poll votes"
  on public.community_poll_votes for select using (true);

drop policy if exists "Authenticated insert own poll vote" on public.community_poll_votes;
create policy "Authenticated insert own poll vote"
  on public.community_poll_votes for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Authenticated update own poll vote" on public.community_poll_votes;
create policy "Authenticated update own poll vote"
  on public.community_poll_votes for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Seed active 2026 F1 Fan Polls
insert into public.community_polls (id, question_ko, question_en, options, is_active)
values
  (
    '2026-wdc-favorite',
    '2026 월드 드라이버 챔피언 유력 후보는?',
    'Who will win the 2026 Drivers'' Championship?',
    '[
      {"id":"norris","labelKo":"L. 노리스 (McLaren)","labelEn":"L. Norris (McLaren)","color":"#FF8000"},
      {"id":"leclerc","labelKo":"C. 르클레르 (Ferrari)","labelEn":"C. Leclerc (Ferrari)","color":"#E8002D"},
      {"id":"verstappen","labelKo":"M. 베르스타펜 (Red Bull)","labelEn":"M. Verstappen (Red Bull)","color":"#3671C6"},
      {"id":"hamilton","labelKo":"L. 해밀턴 (Ferrari)","labelEn":"L. Hamilton (Ferrari)","color":"#F59E0B"}
    ]'::jsonb,
    true
  ),
  (
    '2026-wcc-darkhorse',
    '2026 신규 규정 최대 다크호스 팀은?',
    'Biggest dark horse constructor under 2026 rules?',
    '[
      {"id":"aston-martin","labelKo":"애스턴 마틴 (뉴이 + 혼다)","labelEn":"Aston Martin (Newey + Honda)","color":"#229971"},
      {"id":"mercedes","labelKo":"메르세데스 (신형 하이브리드 PU)","labelEn":"Mercedes (2026 Hybrid PU)","color":"#27F4D2"},
      {"id":"williams","labelKo":"윌리엄스 (사인츠 + 알본)","labelEn":"Williams (Sainz + Albon)","color":"#1868DB"},
      {"id":"audi","labelKo":"아우디 (풀 팩토리 데뷔)","labelEn":"Audi (Works Factory Debut)","color":"#F50537"}
    ]'::jsonb,
    true
  ),
  (
    '2026-new-entry-pick',
    '2026 가장 기대되는 신규 관전 포인트는?',
    'Most exciting 2026 F1 storyline?',
    '[
      {"id":"active-aero","labelKo":"액티브 에어로 & 오버테이크 모드","labelEn":"Active Aero & Overtake Mode","color":"#E10600"},
      {"id":"cadillac","labelKo":"캐딜락 11번째 팀 & 페레즈·보타스","labelEn":"Cadillac 11th Team (Pérez & Bottas)","color":"#C9A44C"},
      {"id":"rookies","labelKo":"안토넬리·하자르·린드블라드 영건 대전","labelEn":"Antonelli, Hadjar & Lindblad Youth Wave","color":"#6692FF"}
    ]'::jsonb,
    true
  )
on conflict (id) do nothing;
