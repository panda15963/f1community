-- ============================================================================
-- Toss Payments Orders & Membership Billing History
-- ============================================================================

create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  order_id text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  user_email text not null,
  user_nickname text not null,
  plan text not null check (plan in ('pro', 'vip')),
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  order_name text not null,
  amount integer not null check (amount > 0),
  currency text not null default 'KRW',
  status text not null default 'READY'
    check (status in ('READY', 'DONE', 'CANCELED', 'FAILED')),
  payment_key text unique,
  method text,
  receipt_url text,
  cancel_reason text,
  approved_at timestamptz,
  canceled_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payment_orders_user_created
  on public.payment_orders (user_id, created_at desc);

create index if not exists idx_payment_orders_status_created
  on public.payment_orders (status, created_at desc);

alter table public.payment_orders enable row level security;

grant select, insert, update on table public.payment_orders to authenticated;

drop policy if exists "Users or admin read payment orders" on public.payment_orders;
create policy "Users or admin read payment orders"
  on public.payment_orders for select to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

drop policy if exists "Users insert own payment orders" on public.payment_orders;
create policy "Users insert own payment orders"
  on public.payment_orders for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users or admin update payment orders" on public.payment_orders;
create policy "Users or admin update payment orders"
  on public.payment_orders for update to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  )
  with check (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );
