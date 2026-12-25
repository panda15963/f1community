-- ============================================================================
-- Reduce Supabase DB RAM & WAL Pressure:
-- 1. Remove live_chat_messages from supabase_realtime publication
--    (LiveRaceChat now uses Realtime Broadcast instead of postgres_changes)
-- 2. Add retention & feed sorting indexes
-- 3. Add automated daily cleanup for old live chat & info-level audit logs
-- ============================================================================

-- 1. Stop PostgreSQL WAL logical replication fan-out for live chat inserts
do $$
begin
  alter publication supabase_realtime drop table public.live_chat_messages;
exception
  when undefined_object or undefined_table then null;
end $$;

-- 2. Retention & feed performance indexes
create index if not exists idx_live_chat_created
  on public.live_chat_messages (created_at);

create index if not exists idx_audit_logs_level_created
  on public.audit_logs (level, created_at);

create index if not exists idx_posts_pinned_created
  on public.posts (is_pinned desc, created_at desc);

-- 3. Operational data retention cleanup function
--    - live_chat_messages: keep last 30 days
--    - audit_logs (level = 'info'): keep last 90 days (preserve warn/error)
create or replace function public.cleanup_old_operational_data()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_chat integer := 0;
  deleted_logs integer := 0;
begin
  delete from public.live_chat_messages
  where created_at < now() - interval '30 days';
  get diagnostics deleted_chat = row_count;

  if to_regclass('public.audit_logs') is not null then
    delete from public.audit_logs
    where level = 'info'
      and created_at < now() - interval '90 days';
    get diagnostics deleted_logs = row_count;
  end if;

  return jsonb_build_object(
    'deleted_chat_messages', deleted_chat,
    'deleted_audit_logs', deleted_logs,
    'ran_at', now()
  );
end;
$$;

revoke all on function public.cleanup_old_operational_data()
  from public, anon, authenticated;

-- 4. Schedule daily cleanup at 19:00 UTC (04:00 KST) when pg_cron is enabled
do $$
declare
  existing_job_id bigint;
begin
  begin
    create extension if not exists pg_cron with schema extensions;
  exception
    when insufficient_privilege or undefined_file or feature_not_supported then
      raise notice 'pg_cron could not be auto-enabled; enable pg_cron in Supabase Dashboard > Database > Extensions if desired.';
  end;

  if exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'cron' and c.relname = 'job'
  ) then
    select jobid into existing_job_id
    from cron.job
    where jobname = 'f1community_daily_cleanup'
    limit 1;

    if existing_job_id is not null then
      perform cron.unschedule(existing_job_id);
    end if;

    perform cron.schedule(
      'f1community_daily_cleanup',
      '0 19 * * *',
      $job$select public.cleanup_old_operational_data();$job$
    );
  else
    raise notice 'cron.job table not available; skipping pg_cron schedule.';
  end if;
end $$;
