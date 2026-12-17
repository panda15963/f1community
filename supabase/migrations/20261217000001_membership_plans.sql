-- Add membership plan columns to public.profiles (Grandstand Free / Pit Wall Pro / Paddock Club VIP)

alter table public.profiles
  add column if not exists plan text not null default 'free' check (plan in ('free', 'pro', 'vip')),
  add column if not exists plan_billing_cycle text not null default 'monthly' check (plan_billing_cycle in ('monthly', 'yearly')),
  add column if not exists plan_updated_at timestamptz;

update public.profiles
set plan = 'free'
where plan is null or trim(plan) = '';
