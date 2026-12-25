-- ============================================================================
-- Remove public.comments from supabase_realtime publication
-- CommentList now uses Realtime Broadcast instead of postgres_changes,
-- eliminating PostgreSQL WAL logical replication overhead on 512MB instances.
-- ============================================================================

do $$
begin
  alter publication supabase_realtime drop table public.comments;
exception
  when undefined_object or undefined_table then null;
end $$;
