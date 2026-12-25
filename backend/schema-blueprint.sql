-- JorSmart BACKEND BLUEPRINT ONLY. NOT APPLIED TO ANY DATABASE.
-- All tables are in a NON-EXPOSED schema. No customer or public access is granted.
-- Apply only to a dedicated JorSmart staging project after reviewing security and backups.
begin;

create schema if not exists jorsmart_private;
revoke all on schema jorsmart_private from public, anon, authenticated;
alter default privileges in schema jorsmart_private revoke all on tables from public, anon, authenticated;
alter default privileges in schema jorsmart_private revoke all on sequences from public, anon, authenticated;
alter default privileges in schema jorsmart_private revoke execute on functions from public, anon, authenticated;

create table if not exists jorsmart_private.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) between 2 and 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 2 and 180),
  category text not null check (category in ('Dress Shoes','Loafers','Slides','Sneakers')),
  description text,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists jorsmart_private.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references jorsmart_private.products(id) on delete restrict,
  sku text not null unique check (length(sku) between 3 and 64),
  eu_size integer check (eu_size between 30 and 55),
  colour text,
  -- Prices are NULL until explicitly approved. Store money in integer pesewas.
  unit_price_pesewas bigint check (unit_price_pesewas >= 0),
  currency char(3) not null default 'GHS' check (currency = 'GHS'),
  stock_on_hand integer not null default 0 check (stock_on_hand >= 0),
  stock_reserved integer not null default 0 check (stock_reserved >= 0 and stock_reserved <= stock_on_hand),
  active boolean not null default false
);

create table if not exists jorsmart_private.customers (
  id uuid primary key default gen_random_uuid(),
  display_name text check (length(display_name) <= 160),
  whatsapp_e164 text check (whatsapp_e164 ~ '^[+][1-9][0-9]{7,14}draft'
    check (status in ('draft','pending_payment','paid','packing','shipped','delivered','cancelled','refunded')),
  currency char(3) not null default 'GHS' check (currency = 'GHS'),
  subtotal_pesewas bigint not null default 0 check (subtotal_pesewas >= 0),
  delivery_pesewas bigint not null default 0 check (delivery_pesewas >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists jorsmart_private.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references jorsmart_private.orders(id) on delete restrict,
  variant_id uuid not null references jorsmart_private.variants(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 99),
  -- Immutable order-time price snapshot; no browser-submitted price is trusted.
  unit_price_pesewas bigint not null check (unit_price_pesewas >= 0),
  unique (order_id,variant_id)
);

create table if not exists jorsmart_private.payment_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references jorsmart_private.orders(id) on delete restrict,
  provider text not null check (length(provider) between 2 and 60),
  provider_event_id text not null check (length(provider_event_id) between 1 and 255),
  event_type text not null check (length(event_type) between 2 and 80),
  verified boolean not null default false,
  received_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

create table if not exists jorsmart_private.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  created_at timestamptz not null default now()
);

-- Defense in depth: zero client-facing RLS policies. Privileged backend only.
alter table jorsmart_private.products enable row level security;
alter table jorsmart_private.variants enable row level security;
alter table jorsmart_private.customers enable row level security;
alter table jorsmart_private.orders enable row level security;
alter table jorsmart_private.order_items enable row level security;
alter table jorsmart_private.payment_events enable row level security;
alter table jorsmart_private.audit_events enable row level security;

revoke all on all tables in schema jorsmart_private from public, anon, authenticated;
revoke all on all sequences in schema jorsmart_private from public, anon, authenticated;
commit;

-- NOT INCLUDED: privileged API handlers, trusted payment webhook verification,
-- transactional stock reservations, idempotent order state transitions, staff RBAC,
-- personal-data retention, or real payment credentials. DO NOT enable checkout.
),
  email text check (length(email) <= 254),
  created_at timestamptz not null default now(),
  -- Collection/retention policy to be approved before storing personal data.
  constraint customer_contact_present check (whatsapp_e164 is not null or email is not null)
);

create table if not exists jorsmart_private.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references jorsmart_private.customers(id) on delete restrict,
  status text not null default 'draft'
    check (status in ('draft','pending_payment','paid','packing','shipped','delivered','cancelled','refunded')),
  currency char(3) not null default 'GHS' check (currency = 'GHS'),
  subtotal_pesewas bigint not null default 0 check (subtotal_pesewas >= 0),
  delivery_pesewas bigint not null default 0 check (delivery_pesewas >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists jorsmart_private.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references jorsmart_private.orders(id) on delete restrict,
  variant_id uuid not null references jorsmart_private.variants(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 99),
  -- Immutable order-time price snapshot; no browser-submitted price is trusted.
  unit_price_pesewas bigint not null check (unit_price_pesewas >= 0),
  unique (order_id,variant_id)
);

create table if not exists jorsmart_private.payment_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references jorsmart_private.orders(id) on delete restrict,
  provider text not null check (length(provider) between 2 and 60),
  provider_event_id text not null check (length(provider_event_id) between 1 and 255),
  event_type text not null check (length(event_type) between 2 and 80),
  verified boolean not null default false,
  received_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

create table if not exists jorsmart_private.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  created_at timestamptz not null default now()
);

-- Defense in depth: zero client-facing RLS policies. Privileged backend only.
alter table jorsmart_private.products enable row level security;
alter table jorsmart_private.variants enable row level security;
alter table jorsmart_private.customers enable row level security;
alter table jorsmart_private.orders enable row level security;
alter table jorsmart_private.order_items enable row level security;
alter table jorsmart_private.payment_events enable row level security;
alter table jorsmart_private.audit_events enable row level security;

revoke all on all tables in schema jorsmart_private from public, anon, authenticated;
revoke all on all sequences in schema jorsmart_private from public, anon, authenticated;
commit;

-- NOT INCLUDED: privileged API handlers, trusted payment webhook verification,
-- transactional stock reservations, idempotent order state transitions, staff RBAC,
-- personal-data retention, or real payment credentials. DO NOT enable checkout.
draft'
    check (status in ('draft','pending_payment','paid','packing','shipped','delivered','cancelled','refunded')),
  currency char(3) not null default 'GHS' check (currency = 'GHS'),
  subtotal_pesewas bigint not null default 0 check (subtotal_pesewas >= 0),
  delivery_pesewas bigint not null default 0 check (delivery_pesewas >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists jorsmart_private.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references jorsmart_private.orders(id) on delete restrict,
  variant_id uuid not null references jorsmart_private.variants(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 99),
  -- Immutable order-time price snapshot; no browser-submitted price is trusted.
  unit_price_pesewas bigint not null check (unit_price_pesewas >= 0),
  unique (order_id,variant_id)
);

create table if not exists jorsmart_private.payment_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references jorsmart_private.orders(id) on delete restrict,
  provider text not null check (length(provider) between 2 and 60),
  provider_event_id text not null check (length(provider_event_id) between 1 and 255),
  event_type text not null check (length(event_type) between 2 and 80),
  verified boolean not null default false,
  received_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

create table if not exists jorsmart_private.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  created_at timestamptz not null default now()
);

-- Defense in depth: zero client-facing RLS policies. Privileged backend only.
alter table jorsmart_private.products enable row level security;
alter table jorsmart_private.variants enable row level security;
alter table jorsmart_private.customers enable row level security;
alter table jorsmart_private.orders enable row level security;
alter table jorsmart_private.order_items enable row level security;
alter table jorsmart_private.payment_events enable row level security;
alter table jorsmart_private.audit_events enable row level security;

revoke all on all tables in schema jorsmart_private from public, anon, authenticated;
revoke all on all sequences in schema jorsmart_private from public, anon, authenticated;
commit;

-- NOT INCLUDED: privileged API handlers, trusted payment webhook verification,
-- transactional stock reservations, idempotent order state transitions, staff RBAC,
-- personal-data retention, or real payment credentials. DO NOT enable checkout.
),
  email text check (length(email) <= 254),
  created_at timestamptz not null default now(),
  -- Collection/retention policy to be approved before storing personal data.
  constraint customer_contact_present check (whatsapp_e164 is not null or email is not null)
);

create table if not exists jorsmart_private.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references jorsmart_private.customers(id) on delete restrict,
  status text not null default 'draft'
    check (status in ('draft','pending_payment','paid','packing','shipped','delivered','cancelled','refunded')),
  currency char(3) not null default 'GHS' check (currency = 'GHS'),
  subtotal_pesewas bigint not null default 0 check (subtotal_pesewas >= 0),
  delivery_pesewas bigint not null default 0 check (delivery_pesewas >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists jorsmart_private.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references jorsmart_private.orders(id) on delete restrict,
  variant_id uuid not null references jorsmart_private.variants(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 99),
  -- Immutable order-time price snapshot; no browser-submitted price is trusted.
  unit_price_pesewas bigint not null check (unit_price_pesewas >= 0),
  unique (order_id,variant_id)
);

create table if not exists jorsmart_private.payment_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references jorsmart_private.orders(id) on delete restrict,
  provider text not null check (length(provider) between 2 and 60),
  provider_event_id text not null check (length(provider_event_id) between 1 and 255),
  event_type text not null check (length(event_type) between 2 and 80),
  verified boolean not null default false,
  received_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

create table if not exists jorsmart_private.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  created_at timestamptz not null default now()
);

-- Defense in depth: zero client-facing RLS policies. Privileged backend only.
alter table jorsmart_private.products enable row level security;
alter table jorsmart_private.variants enable row level security;
alter table jorsmart_private.customers enable row level security;
alter table jorsmart_private.orders enable row level security;
alter table jorsmart_private.order_items enable row level security;
alter table jorsmart_private.payment_events enable row level security;
alter table jorsmart_private.audit_events enable row level security;

revoke all on all tables in schema jorsmart_private from public, anon, authenticated;
revoke all on all sequences in schema jorsmart_private from public, anon, authenticated;
commit;

-- NOT INCLUDED: privileged API handlers, trusted payment webhook verification,
-- transactional stock reservations, idempotent order state transitions, staff RBAC,
-- personal-data retention, or real payment credentials. DO NOT enable checkout.
