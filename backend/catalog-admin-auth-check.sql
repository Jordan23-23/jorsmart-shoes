begin;
create or replace function public.jorsmart_is_catalog_staff()
returns boolean language sql stable security invoker
set search_path = ''
as $$
  select jorsmart_private.is_catalog_staff();
$$;
revoke all on function public.jorsmart_is_catalog_staff() from public, anon, authenticated;
grant execute on function public.jorsmart_is_catalog_staff() to authenticated;
commit;