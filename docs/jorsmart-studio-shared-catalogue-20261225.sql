-- Staging only. Existing catalogue rows and old Site D1/R2 data are retained.
alter table public.jorsmart_catalog
  add column if not exists studio_description text not null default '',
  add column if not exists studio_variant_display jsonb not null default '[]'::jsonb;
alter table public.jorsmart_catalog drop constraint jorsmart_catalog_image_path_check;
alter table public.jorsmart_catalog add constraint jorsmart_catalog_image_path_check
  check (image_path ~ '^/images/[A-Za-z0-9._-]+[.](jpg|jpeg|png|webp)$'
      or image_path ~ '^https://llrqbsbajpltiggxnefa[.]supabase[.]co/storage/v1/object/public/jorsmart-product-photos/staging/[A-Za-z0-9._-]+[.](jpg|jpeg|png|webp)$');
grant insert (style_group,color_name,available_colors,studio_description,studio_variant_display)
  on public.jorsmart_catalog to authenticated;
grant update (style_group,color_name,available_colors,studio_description,studio_variant_display)
  on public.jorsmart_catalog to authenticated;
create table public.jorsmart_studio_inventory (
  product_slug text primary key references public.jorsmart_catalog(slug) on delete cascade,
  variants jsonb not null check (jsonb_typeof(variants)='array' and jsonb_array_length(variants)<=20)
);
alter table public.jorsmart_studio_inventory enable row level security;
revoke all on public.jorsmart_studio_inventory from public,anon,authenticated,service_role;
grant select,insert,update on public.jorsmart_studio_inventory to authenticated;
create policy "Staff only inventory read" on public.jorsmart_studio_inventory for select to authenticated
  using ((select jorsmart_private.is_catalog_staff()));
create policy "Staff only inventory insert" on public.jorsmart_studio_inventory for insert to authenticated
  with check ((select jorsmart_private.is_catalog_staff()));
create policy "Staff only inventory update" on public.jorsmart_studio_inventory for update to authenticated
  using ((select jorsmart_private.is_catalog_staff())) with check ((select jorsmart_private.is_catalog_staff()));
create or replace function jorsmart_private.studio_touch_catalog() returns trigger
language plpgsql security invoker set search_path='' as $$ begin new.updated_at=clock_timestamp();return new;end;$$;
create trigger studio_touch_catalog before update on public.jorsmart_catalog for each row execute function jorsmart_private.studio_touch_catalog();
create or replace function public.jorsmart_studio_save(p_slug text,p_create boolean,p_expected timestamptz,p_data jsonb,p_variants jsonb)
returns text language plpgsql security invoker set search_path='' as $$
declare v jsonb; colors text[]; sizes integer[]; display jsonb; photo text; changed integer;
begin
 if not jorsmart_private.is_catalog_staff() then raise exception 'Not authorized' using errcode='42501'; end if;
 if p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or jsonb_typeof(p_data) <> 'object' or jsonb_typeof(p_variants) <> 'array' or jsonb_array_length(p_variants)>20 or jsonb_array_length(p_variants)<1 or octet_length(p_variants::text)>50000 then raise exception 'Invalid product details'; end if;
 for v in select value from jsonb_array_elements(p_variants) loop
   if coalesce(char_length(v->>'name'),0)<2 or char_length(v->>'name')>40 or v->>'hex' !~ '^#[a-fA-F0-9]{6}$'
       or (v->>'stock' is not null and (v->>'stock' !~ '^[0-9]+$' or (v->>'stock')::numeric>1000000))
       or coalesce(char_length(v->>'sku'),0)>100 or coalesce(char_length(v->>'id'),0)>100
       or (coalesce(v->>'image','')<>'' and v->>'image' !~ '^(/images/[A-Za-z0-9._-]+[.](jpg|jpeg|png|webp)|https://llrqbsbajpltiggxnefa[.]supabase[.]co/storage/v1/object/public/jorsmart-product-photos/staging/[A-Za-z0-9._-]+[.](jpg|jpeg|png|webp))$')
    then raise exception 'Invalid color variant'; end if;
 end loop;
 if (select count(distinct lower(value->>'name')) from jsonb_array_elements(p_variants))<>jsonb_array_length(p_variants) then raise exception 'Duplicate colors';end if;
 select coalesce(array_agg(value->>'name'),'{}'::text[]) into colors from jsonb_array_elements(p_variants) where value->>'name'<>'Color on request';
 select coalesce(array_agg(value::integer),'{}'::integer[]) into sizes from jsonb_array_elements_text(p_data->'sizes_eu');
 if exists(select 1 from unnest(sizes) as n where n<30 or n>55) or cardinality(sizes)>26 then raise exception 'Invalid sizes';end if;
 if coalesce(char_length(p_data->>'description'),0)>2000 then raise exception 'Description too long';end if;
 select coalesce(jsonb_agg(jsonb_build_object('name',value->>'name','hex',value->>'hex','image',coalesce(value->>'image',''),'availability',case when value->>'stock' is null then 'unconfirmed' when (value->>'stock')::int=0 then 'out_of_stock' else 'in_stock' end)),'[]'::jsonb) into display from jsonb_array_elements(p_variants);
 photo=nullif(p_data->>'image_path','');
 if (p_data->>'is_published')::boolean and photo is null then raise exception 'An active listing needs a photo';end if;
 if p_create then
   insert into public.jorsmart_catalog(slug,name,category,image_path,sizes_eu,price_pesewas,is_published,available_colors,studio_description,studio_variant_display)
    values(p_slug,p_data->>'name',p_data->>'category',photo,sizes,(p_data->>'price_pesewas')::bigint,false,colors,coalesce(p_data->>'description',''),display);
   if (p_data->>'is_published')::boolean then update public.jorsmart_catalog set is_published=true where slug=p_slug;end if;
 else
   update public.jorsmart_catalog set name=p_data->>'name',category=p_data->>'category',image_path=photo,sizes_eu=sizes,price_pesewas=(p_data->>'price_pesewas')::bigint,is_published=(p_data->>'is_published')::boolean,available_colors=colors,color_name=case when cardinality(colors)=1 then colors[1] else null end,studio_description=coalesce(p_data->>'description',''),studio_variant_display=display where slug=p_slug and updated_at=p_expected;
   get diagnostics changed=row_count; if changed<>1 then raise exception 'Product changed elsewhere. Refresh and try again.' using errcode='40001';end if;
 end if;
 insert into public.jorsmart_studio_inventory(product_slug,variants) values(p_slug,p_variants) on conflict(product_slug) do update set variants=excluded.variants;
 return p_slug;
end;$$;
revoke execute on function public.jorsmart_studio_save(text,boolean,timestamptz,jsonb,jsonb) from public,anon,service_role;
grant execute on function public.jorsmart_studio_save(text,boolean,timestamptz,jsonb,jsonb) to authenticated;
