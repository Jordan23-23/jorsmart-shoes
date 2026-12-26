
create or replace function jorsmart_private.guard_test_order_line() returns trigger language plpgsql security invoker set search_path='' as $$
declare parent_status text; prod record; available_stock bigint; requested_stock bigint;
begin
 select status into parent_status from public.jorsmart_order_requests where id=new.order_id for update;
 if parent_status is distinct from 'received' then raise exception 'Order lines are locked after confirmation.'; end if;
 if tg_op='UPDATE' and (new.id<>old.id or new.order_id<>old.order_id or new.product_slug<>old.product_slug or new.product_name<>old.product_name or new.quantity<>old.quantity or new.size_eu<>old.size_eu or new.color_name<>old.color_name) then raise exception 'Order line identity is immutable.'; end if;
 if new.quote_confirmed then
   select c.*,p.supplier_cost_pesewas into prod from public.jorsmart_catalog c left join public.jorsmart_supplier_pricing p on p.product_slug=c.slug where c.slug=new.product_slug and c.is_published;
   if not found or prod.price_pesewas is null or prod.supplier_cost_pesewas is null or new.unit_sale_pesewas is distinct from prod.price_pesewas or new.unit_cost_pesewas is distinct from prod.supplier_cost_pesewas or not(new.size_eu=any(prod.sizes_eu)) then raise exception 'Quote must match verified catalogue price, supplier cost and size.'; end if;
   if nullif(btrim(new.color_name),'') is null or not(lower(new.color_name)=lower(coalesce(prod.color_name,'')) or exists(select 1 from unnest(prod.available_colors) c where lower(c)=lower(new.color_name)) or exists(select 1 from jsonb_array_elements(prod.studio_variant_display) c where lower(c->>'name')=lower(new.color_name))) then raise exception 'Quote must match a verified catalogue color.'; end if;
   select (v->>'stock')::bigint into available_stock from public.jorsmart_studio_inventory i cross join lateral jsonb_array_elements(i.variants) v where i.product_slug=new.product_slug and lower(v->>'name')=lower(new.color_name) and jsonb_typeof(v->'stock')='number' limit 1;
   if available_stock is not null then
      select coalesce(sum(quantity),0)+new.quantity into requested_stock from public.jorsmart_order_lines where order_id=new.order_id and product_slug=new.product_slug and lower(color_name)=lower(new.color_name) and id<>new.id;
      if requested_stock>available_stock then raise exception 'Requested quantity exceeds recorded color stock; reconfirm inventory.'; end if;
   end if;
 end if;
 return new;
end $$;
revoke all on function jorsmart_private.guard_test_order_line() from public,anon,authenticated;
create function jorsmart_private.guard_test_order_profit() returns trigger language plpgsql security invoker set search_path='' as $$
declare total bigint; supplier bigint; fee bigint;
begin
 if new.status='awaiting_test_payment' and old.status is distinct from new.status then
   select sum(quantity*unit_sale_pesewas)+new.delivery_pesewas,sum(quantity*unit_cost_pesewas) into total,supplier from public.jorsmart_order_lines where order_id=new.id;
   if total is null or total<=0 or supplier is null or new.delivery_cost_pesewas is null then raise exception 'Confirmed quote must have a positive total, cost and delivery.'; end if;
   fee:=(total*195+5000)/10000;
   if total-supplier-new.delivery_cost_pesewas-fee<0 then raise exception 'Estimated net profit is negative after courier and payment fee.'; end if;
 end if;
 return new;
end $$;
revoke all on function jorsmart_private.guard_test_order_profit() from public,anon,authenticated;
create trigger jorsmart_order_profit_guard before update on public.jorsmart_order_requests for each row execute function jorsmart_private.guard_test_order_profit();

-- Apply after the Studio workflow metadata migration.

create or replace function jorsmart_private.guard_test_order_line() returns trigger language plpgsql security invoker set search_path='' as $$
declare parent_status text; prod record; available_stock bigint; requested_stock bigint;
begin
 select status into parent_status from public.jorsmart_order_requests where id=new.order_id for update;
 if parent_status is distinct from 'received' then raise exception 'Order lines are locked after confirmation.'; end if;
 if tg_op='UPDATE' and (new.id<>old.id or new.order_id<>old.order_id or new.product_slug<>old.product_slug or new.product_name<>old.product_name or new.quantity<>old.quantity or new.size_eu<>old.size_eu or new.color_name<>old.color_name) then raise exception 'Order line identity is immutable.'; end if;
 if new.quote_confirmed then
   select c.*,p.supplier_cost_pesewas into prod from public.jorsmart_catalog c left join public.jorsmart_supplier_pricing p on p.product_slug=c.slug where c.slug=new.product_slug and c.is_published;
   if not found or prod.price_pesewas is null or prod.supplier_cost_pesewas is null or new.unit_sale_pesewas is distinct from prod.price_pesewas or new.unit_cost_pesewas is distinct from prod.supplier_cost_pesewas or not(new.size_eu=any(prod.sizes_eu)) then raise exception 'Quote must match verified catalogue price, supplier cost and size.'; end if;
   if not exists(select 1 from public.jorsmart_studio_workflow w where w.product_slug=new.product_slug and w.verified_revision=prod.updated_at and w.supplier_confirmed_at is not null and w.stock_checked_at>=now()-interval '7 days' and w.archived_at is null) then raise exception 'Confirm supplier details and fresh stock in Storefront Studio first.'; end if;
   if nullif(btrim(new.color_name),'') is null or not(lower(new.color_name)=lower(coalesce(prod.color_name,'')) or exists(select 1 from unnest(prod.available_colors) c where lower(c)=lower(new.color_name)) or exists(select 1 from jsonb_array_elements(prod.studio_variant_display) c where lower(c->>'name')=lower(new.color_name))) then raise exception 'Quote must match a verified catalogue color.'; end if;
   select (v->>'stock')::bigint into available_stock from public.jorsmart_studio_inventory i cross join lateral jsonb_array_elements(i.variants) v where i.product_slug=new.product_slug and lower(v->>'name')=lower(new.color_name) and jsonb_typeof(v->'stock')='number' limit 1;
   if available_stock is not null then
      select coalesce(sum(quantity),0)+new.quantity into requested_stock from public.jorsmart_order_lines where order_id=new.order_id and product_slug=new.product_slug and lower(color_name)=lower(new.color_name) and id<>new.id;
      if requested_stock>available_stock then raise exception 'Requested quantity exceeds recorded color stock; reconfirm inventory.'; end if;
   end if;
 end if;
 return new;
end $$;
revoke all on function jorsmart_private.guard_test_order_line() from public,anon,authenticated;
