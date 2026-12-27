begin;
drop policy if exists "Published JorSmart catalogue read only" on public.jorsmart_catalog;
drop policy if exists "Staff may read unpublished catalogue" on public.jorsmart_catalog;
create policy "Anonymous may read published catalogue"
 on public.jorsmart_catalog for select to anon using (is_published = true);
create policy "Authenticated may read published or assigned staff catalogue"
 on public.jorsmart_catalog for select to authenticated
 using (is_published = true or (select jorsmart_private.is_catalog_staff()));
commit;