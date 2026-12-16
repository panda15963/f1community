-- Grant explicit Postgres table & function privileges to Supabase anon and authenticated roles.
-- Row Level Security (RLS) policies still strictly enforce per-row access rules.

grant usage on schema public to anon, authenticated;

-- Public F1 catalog tables
grant select on public.teams, public.drivers, public.circuits, public.races
  to anon, authenticated;
grant update on public.teams, public.drivers, public.races
  to authenticated;

-- User profiles
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

-- Community, comments, likes, predictions, live chat
grant select on
  public.posts,
  public.comments,
  public.post_likes,
  public.race_predictions,
  public.live_chat_messages
  to anon, authenticated;

grant insert, update, delete on
  public.posts,
  public.comments,
  public.post_likes,
  public.race_predictions,
  public.live_chat_messages
  to authenticated;

-- Web Push subscriptions
grant select, insert, update on public.push_subscriptions
  to anon, authenticated;

-- RPC functions
grant execute on function public.is_nickname_available(text) to anon, authenticated;
grant execute on function public.increment_post_view(uuid) to anon, authenticated;
