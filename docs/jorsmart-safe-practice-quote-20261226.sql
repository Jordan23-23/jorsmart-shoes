
alter table public.jorsmart_order_requests add column quote_basis text check (quote_basis in ('verified','practice'));
create or replace function jorsmart_private.guard_test_order_change() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='INSERT' then
   if new.status <> 'received' or new.is_test is not true or new.created_by is distinct from auth.uid() or new.quote_basis is not null then
     raise exception 'New orders must be received staging records created by signed-in staff.';
   end if;
   return new;
 end if;
 if new.id<>old.id or new.request_key<>old.request_key or new.created_by<>old.created_by or new.created_at<>old.created_at or not new.is_test then
   raise exception 'Immutable order data.';
 end if;
 if new.quote_basis is distinct from old.quote_basis and not (old.status='received' and new.status='stock_confirmed' and old.quote_basis is null) then
   raise exception 'Quote basis is locked.';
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
   if new.status='stock_confirmed' then
     if new.delivery_pesewas is null or new.delivery_cost_pesewas is null or not exists (select 1 from public.jorsmart_order_lines where order_id=new.id) then
      raise exception 'Set both delivery amounts and add requested products.';
     end if;
     if new.quote_basis='practice' then
       if exists(select 1 from public.jorsmart_order_lines where order_id=new.id and (unit_sale_pesewas is null or unit_cost_pesewas is null or unit_sale_pesewas<unit_cost_pesewas)) then
         raise exception 'Practice needs recorded selling price and supplier cost for every line.';
       end if;
     else
       if exists(select 1 from public.jorsmart_order_lines where order_id=new.id and not quote_confirmed) then
         raise exception 'Confirm product costs, prices, sizes, colors, and delivery first.';
       end if;
       new.quote_basis='verified';
     end if;
   end if;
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
create function public.jorsmart_prepare_practice_quote(p_order_id uuid,p_delivery_pesewas bigint,p_delivery_cost_pesewas bigint)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare ord record;
begin
 if not jorsmart_private.is_catalog_staff() then raise exception 'Staff required' using errcode='42501';end if;
 select id,status,is_test into ord from public.jorsmart_order_requests where id=p_order_id for update;
 if not found or ord.is_test is not true or ord.status<>'received' then raise exception 'Practice quote requires a received test order.';end if;
 if p_delivery_pesewas is null or p_delivery_cost_pesewas is null or p_delivery_pesewas<0 or p_delivery_cost_pesewas<0 then raise exception 'Enter both fictional delivery amounts.';end if;
 update public.jorsmart_order_requests set delivery_pesewas=p_delivery_pesewas,delivery_cost_pesewas=p_delivery_cost_pesewas,status='stock_confirmed',quote_basis='practice' where id=p_order_id;
 return jsonb_build_object('id',p_order_id,'status','stock_confirmed','quote_basis','practice','is_test',true);
end $$;
revoke all on function public.jorsmart_prepare_practice_quote(uuid,bigint,bigint) from public,anon,authenticated;
grant execute on function public.jorsmart_prepare_practice_quote(uuid,bigint,bigint) to authenticated;
create or replace view public.jorsmart_test_order_summary with (security_invoker=true) as
select o.id,o.order_ref,o.status,o.customer_name,o.customer_phone,o.region,o.town,o.delivery_address,o.channel,o.notes,o.delivery_pesewas,o.delivery_cost_pesewas,o.tracking_reference,o.created_at,o.updated_at,o.is_test,
 count(l.id)::integer as line_count,coalesce(sum(l.quantity),0)::integer as item_count,
 case when count(l.id)>0 and count(l.unit_sale_pesewas)=count(l.id) then sum(l.quantity*l.unit_sale_pesewas) end as product_subtotal_pesewas,
 case when count(l.id)>0 and count(l.unit_cost_pesewas)=count(l.id) then sum(l.quantity*l.unit_cost_pesewas) end as supplier_cost_pesewas,
 case when count(l.id)>0 and count(l.unit_sale_pesewas)=count(l.id) and o.delivery_pesewas is not null then sum(l.quantity*l.unit_sale_pesewas)+o.delivery_pesewas end as quoted_total_pesewas,
 o.quote_basis
from public.jorsmart_order_requests o left join public.jorsmart_order_lines l on l.order_id=o.id group by o.id;
revoke all on public.jorsmart_test_order_summary from public,anon,authenticated;
grant select on public.jorsmart_test_order_summary to authenticated;
