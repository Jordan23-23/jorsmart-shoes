-- Staging-only public, read-only product catalogue projection.
-- Private inventory, customers and orders remain in jorsmart_private.
begin;
create table if not exists public.jorsmart_catalog (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 2 and 180),
  category text not null check (category in ('Dress Shoes','Loafers','Slides','Sneakers')),
  image_path text check (image_path ~ '^/images/[A-Za-z0-9._-]+\\.(jpg|jpeg|png|webp)$'),
  sizes_eu integer[] not null default '{}'::integer[],
  price_pesewas bigint check (price_pesewas >= 0),
  is_published boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint sizes_reasonable check (array_length(sizes_eu,1) is null or array_length(sizes_eu,1) <= 30)
);
alter table public.jorsmart_catalog enable row level security;
revoke all on public.jorsmart_catalog from public, anon, authenticated;
grant select on public.jorsmart_catalog to anon, authenticated;
create policy "Published JorSmart catalogue read only"
  on public.jorsmart_catalog for select
  to anon, authenticated using (is_published = true);
commit;
