begin;
create table if not exists jorsmart_private.catalog_staff_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table jorsmart_private.catalog_staff_members enable row level security;
revoke all on jorsmart_private.catalog_staff_members from public, anon, authenticated;
create or replace function jorsmart_private.is_catalog_staff()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null and exists (
    select 1 from jorsmart_private.catalog_staff_members s
    where s.user_id = (select auth.uid())
  );
$$;
revoke all on function jorsmart_private.is_catalog_staff() from public, anon, authenticated;
grant usage on schema jorsmart_private to authenticated;
grant execute on function jorsmart_private.is_catalog_staff() to authenticated;
create policy "Staff may read unpublished catalogue"
 on public.jorsmart_catalog for select
 to authenticated
 using ((select jorsmart_private.is_catalog_staff()));
create policy "Staff may update catalogue"
 on public.jorsmart_catalog for update
 to authenticated
 using ((select jorsmart_private.is_catalog_staff()))
 with check ((select jorsmart_private.is_catalog_staff()));
grant update (name, category, sizes_eu, price_pesewas, is_published)
 on public.jorsmart_catalog to authenticated;
commit;