-- Kilno store schema. Run once in Supabase → SQL Editor.

create table if not exists public.orders (
  id                      uuid primary key default gen_random_uuid(),
  paypal_order_id         text not null unique,
  paypal_capture_id       text unique,
  -- created | paid | pending | refunded | denied | shipped
  status                  text not null default 'created',
  email                   text,
  customer_name           text,
  shipping_address        jsonb,
  items                   jsonb not null default '[]'::jsonb,
  amount                  numeric(10,2) not null,
  currency                text not null default 'USD',
  tracking_carrier        text,
  tracking_number         text,
  tracking_url            text,
  confirmation_sent_at    timestamptz,
  shipping_email_sent_at  timestamptz,
  paid_at                 timestamptz,
  shipped_at              timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_email_idx  on public.orders (email);

-- Raw webhook log (idempotency + debugging)
create table if not exists public.webhook_events (
  id          text primary key,           -- PayPal event id
  event_type  text not null,
  payload     jsonb not null,
  received_at timestamptz not null default now()
);

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
for each row execute function public.touch_updated_at();

-- Lock tables down: only the server (service_role key) may read/write.
alter table public.orders         enable row level security;
alter table public.webhook_events enable row level security;
