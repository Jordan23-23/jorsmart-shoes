
create table public.jorsmart_order_requests (
  id uuid primary key default gen_random_uuid(),
  request_key uuid not null unique,
  order_ref text generated always as ('JS-T-' || upper(substr(replace(id::text,'-',''),1,12))) stored unique,
  customer_name text not null check (length(btrim(customer_name)) between 1 and 120),
  customer_phone text check (customer_phone is null or length(customer_phone) between 5 and 40),
  region text check (region is null or length(region)<=60),
  town text check (town is null or length(town)<=100),
  delivery_address text check (delivery_address is null or length(delivery_address)<=400),
  channel text not null default 'whatsapp' check (channel in ('whatsapp','storefront','manual')),
  notes text not null default '' check (length(notes)<=1000),
  status text not null default 'received' check (status in ('received','stock_confirmed','awaiting_test_payment','test_paid','dispatched','delivered','cancelled','test_refunded')),
  delivery_pesewas bigint check (delivery_pesewas between 0 and 100000000),
  delivery_cost_pesewas bigint check (delivery_cost_pesewas between 0 and 100000000),
  tracking_reference text check (tracking_reference is null or length(tracking_reference)<=160),
  is_test boolean not null default true check (is_test),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.jorsmart_order_lines (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.jorsmart_order_requests(id) on delete restrict,
  product_slug text not null check (length(product_slug) between 1 and 250),
  product_name text not null check (length(product_name) between 1 and 200),
  size_eu integer not null check (size_eu between 20 and 60),
  color_name text not null default '' check (length(color_name)<=100),
  quantity integer not null check (quantity between 1 and 25),
  unit_sale_pesewas bigint check (unit_sale_pesewas between 0 and 100000000),
  unit_cost_pesewas bigint check (unit_cost_pesewas between 0 and 100000000),
  quote_confirmed boolean not null default false,
  check (not quote_confirmed or (unit_sale_pesewas is not null and unit_cost_pesewas is not null and unit_sale_pesewas>=unit_cost_pesewas))
);
create index jorsmart_order_requests_status_recent on public.jorsmart_order_requests(status,created_at desc);
create index jorsmart_order_lines_parent on public.jorsmart_order_lines(order_id);
alter table public.jorsmart_order_requests enable row level security;
alter table public.jorsmart_order_lines enable row level security;
revoke all on public.jorsmart_order_requests, public.jorsmart_order_lines from public,anon,authenticated;
grant select,insert,update on public.jorsmart_order_requests,public.jorsmart_order_lines to authenticated;
create policy "Staff only order records" on public.jorsmart_order_requests for all to authenticated using ((select jorsmart_private.is_catalog_staff())) with check ((select jorsmart_private.is_catalog_staff()));
create policy "Staff only order lines" on public.jorsmart_order_lines for all to authenticated using ((select jorsmart_private.is_catalog_staff())) with check ((select jorsmart_private.is_catalog_staff()));
create function jorsmart_private.guard_test_order_change() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='INSERT' then
   if new.status <> 'received' or new.is_test is not true or new.created_by is distinct from auth.uid() then
     raise exception 'New orders must be received staging records created by signed-in staff.';
   end if;
   return new;
 end if;
 if new.id<>old.id or new.request_key<>old.request_key or new.created_by<>old.created_by or new.created_at<>old.created_at or not new.is_test then
   raise exception 'Immutable order data.';
 end if;
 if new.status<>old.status then
   if not (
      (old.status='received' and new.status in ('stock_confirmed','cancelled')) or
      (old.status='stock_confirmed' and new.status in ('awaiting_test_payment','cancelled')) or
      (old.status='awaiting_test_payment' and new.status in ('test_paid','cancelled')) or
      (old.status='test_paid' and new.status in ('dispatched','test_refunded')) or
      (old.status='dispatched' and new.status in ('delivered','test_refunded')) or
      (old.status='delivered' and new.status='test_refunded')
   ) then raise exception 'Invalid staging status transition.'; end if;
   if new.status='stock_confirmed' and (new.delivery_pesewas is null or new.delivery_cost_pesewas is null or
       not exists (select 1 from public.jorsmart_order_lines where order_id=new.id) or
       exists (select 1 from public.jorsmart_order_lines where order_id=new.id and not quote_confirmed))
   then raise exception 'Confirm product costs, prices, sizes, colors, and delivery first.'; end if;
   if new.status='dispatched' and nullif(btrim(new.tracking_reference),'') is null then
      raise exception 'Add a test courier tracking reference first.';
   end if;
 end if;
 if old.status <> 'received' and (new.delivery_pesewas is distinct from old.delivery_pesewas or new.delivery_cost_pesewas is distinct from old.delivery_cost_pesewas)
 then raise exception 'Confirmed quote is locked.'; end if;
 new.updated_at=now();
 return new;
end $$;
revoke all on function jorsmart_private.guard_test_order_change() from public,anon,authenticated;
create trigger jorsmart_order_requests_guard before insert or update on public.jorsmart_order_requests for each row execute function jorsmart_private.guard_test_order_change();
create function jorsmart_private.guard_test_order_line() returns trigger language plpgsql security invoker set search_path='' as $$
declare parent_status text;
begin
 select status into parent_status from public.jorsmart_order_requests where id=new.order_id for update;
 if parent_status is distinct from 'received' then raise exception 'Order lines are locked after confirmation.'; end if;
 if tg_op='UPDATE' and (new.id<>old.id or new.order_id<>old.order_id or new.product_slug<>old.product_slug or new.product_name<>old.product_name or new.quantity<>old.quantity or new.size_eu<>old.size_eu or new.color_name<>old.color_name) then
   raise exception 'Order line identity is immutable.';
 end if;
 return new;
end $$;
revoke all on function jorsmart_private.guard_test_order_line() from public,anon,authenticated;
create trigger jorsmart_order_lines_guard before insert or update on public.jorsmart_order_lines for each row execute function jorsmart_private.guard_test_order_line();
create function public.jorsmart_create_test_order(p_request_key uuid,p_customer_name text,p_customer_phone text,p_region text,p_town text,p_delivery_address text,p_channel text,p_notes text,p_items jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare new_order uuid; item jsonb; prod record; existing_ref text;
begin
 if not jorsmart_private.is_catalog_staff() then raise exception 'Staff required' using errcode='42501'; end if;
 if p_request_key is null or jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 20 then raise exception 'Choose 1 to 20 product lines.'; end if;
 select id,order_ref into new_order,existing_ref from public.jorsmart_order_requests where request_key=p_request_key;
 if found then return jsonb_build_object('id',new_order,'order_ref',existing_ref,'is_test',true); end if;
 insert into public.jorsmart_order_requests(request_key,customer_name,customer_phone,region,town,delivery_address,channel,notes)
 values(p_request_key,btrim(p_customer_name),nullif(btrim(p_customer_phone),''),nullif(btrim(p_region),''),nullif(btrim(p_town),''),nullif(btrim(p_delivery_address),''),p_channel,coalesce(p_notes,''))
 returning id,order_ref into new_order,existing_ref;
 for item in select value from jsonb_array_elements(p_items)
 loop
   if jsonb_typeof(item) is distinct from 'object' or not (item->>'quantity' ~ '^[0-9]{1,2}$') or not (item->>'size_eu' ~ '^[0-9]{2}$') then raise exception 'Invalid product line.'; end if;
   select c.slug,c.name,c.price_pesewas,p.supplier_cost_pesewas into prod
   from public.jorsmart_catalog c left join public.jorsmart_supplier_pricing p on p.product_slug=c.slug
   where c.slug=item->>'product_slug' and c.is_published;
   if not found then raise exception 'Choose a published catalogue product.'; end if;
   insert into public.jorsmart_order_lines(order_id,product_slug,product_name,size_eu,color_name,quantity,unit_sale_pesewas,unit_cost_pesewas)
   values(new_order,prod.slug,prod.name,(item->>'size_eu')::integer,coalesce(btrim(item->>'color_name'),''),(item->>'quantity')::integer,prod.price_pesewas,prod.supplier_cost_pesewas);
 end loop;
 return jsonb_build_object('id',new_order,'order_ref',existing_ref,'is_test',true);
end $$;
revoke all on function public.jorsmart_create_test_order(uuid,text,text,text,text,text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.jorsmart_create_test_order(uuid,text,text,text,text,text,text,text,jsonb) to authenticated;
create function public.jorsmart_confirm_test_quote(p_order_id uuid,p_delivery_pesewas bigint,p_delivery_cost_pesewas bigint)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare ord record; ln record; prod record;
begin
 if not jorsmart_private.is_catalog_staff() then raise exception 'Staff required' using errcode='42501'; end if;
 select * into ord from public.jorsmart_order_requests where id=p_order_id for update;
 if not found or ord.status<>'received' then raise exception 'Order must be received.'; end if;
 if p_delivery_pesewas is null or p_delivery_cost_pesewas is null or p_delivery_pesewas<0 or p_delivery_cost_pesewas<0 then raise exception 'Enter confirmed delivery charge and cost.'; end if;
 for ln in select * from public.jorsmart_order_lines where order_id=p_order_id
 loop
   select c.*,p.supplier_cost_pesewas into prod from public.jorsmart_catalog c left join public.jorsmart_supplier_pricing p on p.product_slug=c.slug where c.slug=ln.product_slug and c.is_published;
   if not found or prod.price_pesewas is null or prod.supplier_cost_pesewas is null or prod.price_pesewas<prod.supplier_cost_pesewas or not (ln.size_eu=any(prod.sizes_eu)) then raise exception 'Confirm supplier cost, price and size for % in the catalogue.',ln.product_name; end if;
   if nullif(btrim(ln.color_name),'') is null or not (lower(ln.color_name)=lower(coalesce(prod.color_name,'')) or exists(select 1 from unnest(prod.available_colors) as color where lower(color)=lower(ln.color_name)) or exists(select 1 from jsonb_array_elements(prod.studio_variant_display) as color where lower(color->>'name')=lower(ln.color_name))) then raise exception 'Verify color for % in the catalogue.',ln.product_name; end if;
   update public.jorsmart_order_lines set unit_sale_pesewas=prod.price_pesewas,unit_cost_pesewas=prod.supplier_cost_pesewas,quote_confirmed=true where id=ln.id;
 end loop;
 update public.jorsmart_order_requests set delivery_pesewas=p_delivery_pesewas,delivery_cost_pesewas=p_delivery_cost_pesewas,status='stock_confirmed' where id=p_order_id;
 return jsonb_build_object('id',p_order_id,'status','stock_confirmed','is_test',true);
end $$;
revoke all on function public.jorsmart_confirm_test_quote(uuid,bigint,bigint) from public,anon,authenticated;
grant execute on function public.jorsmart_confirm_test_quote(uuid,bigint,bigint) to authenticated;
create view public.jorsmart_test_order_summary with (security_invoker=true) as
select o.id,o.order_ref,o.status,o.customer_name,o.customer_phone,o.region,o.town,o.delivery_address,o.channel,o.notes,o.delivery_pesewas,o.delivery_cost_pesewas,o.tracking_reference,o.created_at,o.updated_at,o.is_test,
 count(l.id)::integer as line_count,coalesce(sum(l.quantity),0)::integer as item_count,
 case when count(l.id)>0 and count(l.unit_sale_pesewas)=count(l.id) then sum(l.quantity*l.unit_sale_pesewas) end as product_subtotal_pesewas,
 case when count(l.id)>0 and count(l.unit_cost_pesewas)=count(l.id) then sum(l.quantity*l.unit_cost_pesewas) end as supplier_cost_pesewas,
 case when count(l.id)>0 and count(l.unit_sale_pesewas)=count(l.id) and o.delivery_pesewas is not null then sum(l.quantity*l.unit_sale_pesewas)+o.delivery_pesewas end as quoted_total_pesewas
from public.jorsmart_order_requests o left join public.jorsmart_order_lines l on l.order_id=o.id group by o.id;
revoke all on public.jorsmart_test_order_summary from public,anon,authenticated;
grant select on public.jorsmart_test_order_summary to authenticated;
