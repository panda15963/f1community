-- ============================================================================
-- Append-Only Security, Payment & Admin Audit Logs
-- ============================================================================

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  category text not null
    check (category in ('payment', 'member', 'moderation', 'f1_data', 'security')),
  level text not null default 'info'
    check (level in ('info', 'warn', 'error')),
  action text not null,
  actor_id uuid,
  actor_email text,
  target_id text,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created
  on public.audit_logs (created_at desc);

create index if not exists idx_audit_logs_category_created
  on public.audit_logs (category, created_at desc);

alter table public.audit_logs enable row level security;

-- Append-only: authenticated users may record their own actor events, only owner admin may read
grant select, insert on table public.audit_logs to authenticated;

drop policy if exists "Admin read audit logs" on public.audit_logs;
create policy "Admin read audit logs"
  on public.audit_logs for select to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

drop policy if exists "Authenticated append own audit logs" on public.audit_logs;
create policy "Authenticated append own audit logs"
  on public.audit_logs for insert to authenticated
  with check (
    actor_id is null or actor_id = (select auth.uid())
  );
