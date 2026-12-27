
create table jorsmart_private.web_test_intake_gate (
 singleton boolean primary key default true check(singleton),
 token_hash bytea not null,
 created_at timestamptz not null default now()
);
revoke all on jorsmart_private.web_test_intake_gate from public,anon,authenticated;
create table public.jorsmart_web_test_enquiries (
 id uuid primary key default gen_random_uuid(),
 request_key uuid not null unique,
 reference text generated always as ('JS-W-'||upper(substr(replace(id::text,'-',''),1,12))) stored unique,
 region text not null default '' check(length(region)<=60),
 town text not null default '' check(length(town)<=100),
 items jsonb not null check(jsonb_typeof(items)='array' and jsonb_array_length(items) between 1 and 20),
 status text not null default 'new' check(status in ('new','converted','dismissed')),
 converted_order_id uuid unique references public.jorsmart_order_requests(id),
 is_test boolean not null default true check(is_test),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check((status='converted')=(converted_order_id is not null))
);
create table public.jorsmart_test_alert_outbox (
 id uuid primary key default gen_random_uuid(),
 enquiry_id uuid not null unique references public.jorsmart_web_test_enquiries(id) on delete restrict,
 reference text not null,
 item_count integer not null check(item_count between 1 and 100),
 channel text not null default 'email' check(channel='email'),
 state text not null default 'preview_only' check(state='preview_only'),
 is_test boolean not null default true check(is_test),
 created_at timestamptz not null default now()
);
create index jorsmart_web_test_enquiries_created on public.jorsmart_web_test_enquiries(created_at desc);
create index jorsmart_test_alert_created on public.jorsmart_test_alert_outbox(created_at desc);
alter table public.jorsmart_web_test_enquiries enable row level security;
alter table public.jorsmart_test_alert_outbox enable row level security;
revoke all on public.jorsmart_web_test_enquiries,public.jorsmart_test_alert_outbox from public,anon,authenticated;
grant select,update on public.jorsmart_web_test_enquiries to authenticated;
grant select on public.jorsmart_test_alert_outbox to authenticated;
create policy "Staff only web test enquiries" on public.jorsmart_web_test_enquiries for all to authenticated using ((select jorsmart_private.is_catalog_staff())) with check ((select jorsmart_private.is_catalog_staff()));
create policy "Staff only alert previews" on public.jorsmart_test_alert_outbox for select to authenticated using ((select jorsmart_private.is_catalog_staff()));
create function jorsmart_private.guard_web_test_enquiry_change() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.id<>old.id or new.request_key<>old.request_key or new.items is distinct from old.items or new.region<>old.region or new.town<>old.town or new.created_at<>old.created_at or not new.is_test then raise exception 'Immutable enquiry data.';end if;
 if old.status<>'new' and (new.status is distinct from old.status or new.converted_order_id is distinct from old.converted_order_id) then raise exception 'Enquiry already closed.';end if;
 if new.status='converted' and not exists(select 1 from public.jorsmart_order_requests where id=new.converted_order_id and request_key=old.id and is_test and channel='storefront') then raise exception 'Enquiry must link to its corresponding test order.';end if;
 new.updated_at=now();return new;
end $$;
revoke all on function jorsmart_private.guard_web_test_enquiry_change() from public,anon,authenticated;
create trigger jorsmart_web_test_enquiries_guard before update on public.jorsmart_web_test_enquiries for each row execute function jorsmart_private.guard_web_test_enquiry_change();
create function public.jorsmart_receive_test_enquiry(p_token text,p_request_key uuid,p_region text,p_town text,p_items jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare item jsonb; prod record; result_items jsonb:='[]'::jsonb; item_count integer:=0; eid uuid; ref text; qty integer; sz integer; color text;
begin
 if p_token is null or length(p_token)<>64 or not exists(select 1 from jorsmart_private.web_test_intake_gate where singleton and token_hash=sha256(convert_to(p_token,'UTF8'))) then
    raise exception 'Test intake gateway authorization required.' using errcode='42501';
 end if;
 if p_request_key is null or coalesce(length(p_region),0)>60 or coalesce(length(p_town),0)>100 or p_items is null or jsonb_typeof(p_items)<>'array' then raise exception 'Invalid test enquiry.';end if;
 if jsonb_array_length(p_items) not between 1 and 20 then raise exception 'Choose 1–20 items.';end if;
 if coalesce(p_region,'')<>'' and p_region not in ('Ahafo','Ashanti','Bono','Bono East','Central','Eastern','Greater Accra','North East','Northern','Oti','Savannah','Upper East','Upper West','Volta','Western','Western North') then raise exception 'Invalid region.';end if;
 perform pg_advisory_xact_lock(360261226);
 select id,reference into eid,ref from public.jorsmart_web_test_enquiries where request_key=p_request_key;
 if found then return jsonb_build_object('reference',ref,'is_test',true,'duplicate',true);end if;
 if (select count(*) from public.jorsmart_web_test_enquiries where created_at>=now()-interval '1 minute')>=20 or
    (select count(*) from public.jorsmart_web_test_enquiries where created_at>=date_trunc('day',now() at time zone 'Africa/Accra') at time zone 'Africa/Accra')>=100
 then raise exception 'Test intake limit reached. Try again later.' using errcode='P0001';end if;
 for item in select value from jsonb_array_elements(p_items) loop
   if jsonb_typeof(item)<>'object' or coalesce(item->>'product_slug','') !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(item->>'product_slug')>200 or coalesce(item->>'size_eu','') !~ '^[0-9]{2}$' or coalesce(item->>'quantity','') !~ '^[0-9]{1,2}$' then raise exception 'Invalid item.';end if;
   qty:=(item->>'quantity')::integer;sz:=(item->>'size_eu')::integer;color:=coalesce(btrim(item->>'color_name'),'');
   if qty not between 1 and 25 or sz not between 20 and 60 or length(color)>100 then raise exception 'Invalid quantity, size or color.';end if;
   item_count:=item_count+qty;if item_count>100 then raise exception 'Test enquiry too large.';end if;
   select slug,name,price_pesewas into prod from public.jorsmart_catalog where slug=item->>'product_slug' and is_published;
   if not found then raise exception 'Product not available in catalogue.';end if;
   result_items:=result_items||jsonb_build_array(jsonb_build_object('product_slug',prod.slug,'product_name',prod.name,'size_eu',sz,'color_name',color,'quantity',qty,'displayed_price_pesewas',prod.price_pesewas));
 end loop;
 insert into public.jorsmart_web_test_enquiries(request_key,region,town,items) values(p_request_key,coalesce(p_region,''),coalesce(btrim(p_town),''),result_items) returning id,reference into eid,ref;
 insert into public.jorsmart_test_alert_outbox(enquiry_id,reference,item_count) values(eid,ref,item_count);
 return jsonb_build_object('reference',ref,'is_test',true,'duplicate',false);
end $$;
revoke all on function public.jorsmart_receive_test_enquiry(text,uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.jorsmart_receive_test_enquiry(text,uuid,text,text,jsonb) to anon;
create function public.jorsmart_convert_test_enquiry(p_enquiry_id uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare en record; r jsonb;
begin
 if not jorsmart_private.is_catalog_staff() then raise exception 'Staff required' using errcode='42501';end if;
 select * into en from public.jorsmart_web_test_enquiries where id=p_enquiry_id for update;
 if not found then raise exception 'Enquiry missing.';end if;
 if en.status='converted' then return jsonb_build_object('id',en.converted_order_id,'is_test',true);end if;
 if en.status<>'new' then raise exception 'Enquiry is closed.';end if;
 r:=public.jorsmart_create_test_order(en.id,'Website test customer',null,en.region,en.town,null,'storefront','Converted from fictional web enquiry '||en.reference,en.items);
 update public.jorsmart_web_test_enquiries set status='converted',converted_order_id=(r->>'id')::uuid where id=en.id;
 return r;
end $$;
revoke all on function public.jorsmart_convert_test_enquiry(uuid) from public,anon,authenticated;
grant execute on function public.jorsmart_convert_test_enquiry(uuid) to authenticated;
create view public.jorsmart_test_daily_report with(security_invoker=true) as
with days as (select (created_at at time zone 'Africa/Accra')::date as day from public.jorsmart_test_order_summary union select (created_at at time zone 'Africa/Accra')::date from public.jorsmart_web_test_enquiries),
orders as (select (created_at at time zone 'Africa/Accra')::date as day,count(*)::integer as orders_created,
 count(*) filter(where status='received')::integer as pending_stock,
 count(*) filter(where status in ('stock_confirmed','awaiting_test_payment'))::integer as pending_payment,
 count(*) filter(where status='test_paid')::integer as paid_awaiting_dispatch,
 count(*) filter(where status='dispatched')::integer as dispatched,
 count(*) filter(where status='delivered')::integer as delivered,
 count(*) filter(where status in ('cancelled','test_refunded'))::integer as cancelled_or_refunded,
 coalesce(sum(quoted_total_pesewas) filter(where status in ('test_paid','dispatched','delivered')),0)::bigint as simulated_paid_total_pesewas,
 coalesce(sum(supplier_cost_pesewas) filter(where status in ('test_paid','dispatched','delivered')),0)::bigint as simulated_supplier_cost_pesewas,
 coalesce(sum(delivery_cost_pesewas) filter(where status in ('test_paid','dispatched','delivered')),0)::bigint as simulated_courier_cost_pesewas,
 coalesce(sum((quoted_total_pesewas*195+5000)/10000) filter(where status in ('test_paid','dispatched','delivered')),0)::bigint as estimated_fee_pesewas
 from public.jorsmart_test_order_summary group by 1),
enquiries as (select (created_at at time zone 'Africa/Accra')::date as day,count(*)::integer as web_enquiries,count(*) filter(where status='new')::integer as new_web_enquiries from public.jorsmart_web_test_enquiries group by 1),
alerts as (select (created_at at time zone 'Africa/Accra')::date as day,count(*)::integer as email_previews from public.jorsmart_test_alert_outbox group by 1)
select d.day,coalesce(e.web_enquiries,0) as web_enquiries,coalesce(e.new_web_enquiries,0) as new_web_enquiries,coalesce(a.email_previews,0) as email_previews,
 coalesce(o.orders_created,0) as orders_created,coalesce(o.pending_stock,0) as pending_stock,coalesce(o.pending_payment,0) as pending_payment,coalesce(o.paid_awaiting_dispatch,0) as paid_awaiting_dispatch,coalesce(o.dispatched,0) as dispatched,coalesce(o.delivered,0) as delivered,coalesce(o.cancelled_or_refunded,0) as cancelled_or_refunded,
 coalesce(o.simulated_paid_total_pesewas,0) as simulated_paid_total_pesewas,coalesce(o.simulated_supplier_cost_pesewas,0) as simulated_supplier_cost_pesewas,coalesce(o.simulated_courier_cost_pesewas,0) as simulated_courier_cost_pesewas,coalesce(o.estimated_fee_pesewas,0) as estimated_fee_pesewas,
 coalesce(o.simulated_paid_total_pesewas-o.simulated_supplier_cost_pesewas-o.simulated_courier_cost_pesewas-o.estimated_fee_pesewas,0) as estimated_net_pesewas,
 true as is_test
from days d left join orders o using(day) left join enquiries e using(day) left join alerts a using(day);
revoke all on public.jorsmart_test_daily_report from public,anon,authenticated;
grant select on public.jorsmart_test_daily_report to authenticated;

-- Apply quoted total and private gateway hardening in order.
create or replace view public.jorsmart_test_daily_report with(security_invoker=true) as
with days as (select (created_at at time zone 'Africa/Accra')::date as day from public.jorsmart_test_order_summary union select (created_at at time zone 'Africa/Accra')::date from public.jorsmart_web_test_enquiries),
orders as (select (created_at at time zone 'Africa/Accra')::date as day,count(*)::integer as orders_created,
 count(*) filter(where status='received')::integer as pending_stock,
 count(*) filter(where status in ('stock_confirmed','awaiting_test_payment'))::integer as pending_payment,
 count(*) filter(where status='test_paid')::integer as paid_awaiting_dispatch,
 count(*) filter(where status='dispatched')::integer as dispatched,
 count(*) filter(where status='delivered')::integer as delivered,
 count(*) filter(where status in ('cancelled','test_refunded'))::integer as cancelled_or_refunded,
 coalesce(sum(quoted_total_pesewas) filter(where status in ('stock_confirmed','awaiting_test_payment','test_paid','dispatched','delivered')),0)::bigint as quoted_total_pesewas,
 coalesce(sum(quoted_total_pesewas) filter(where status in ('test_paid','dispatched','delivered')),0)::bigint as simulated_paid_total_pesewas,
 coalesce(sum(supplier_cost_pesewas) filter(where status in ('test_paid','dispatched','delivered')),0)::bigint as simulated_supplier_cost_pesewas,
 coalesce(sum(delivery_cost_pesewas) filter(where status in ('test_paid','dispatched','delivered')),0)::bigint as simulated_courier_cost_pesewas,
 coalesce(sum((quoted_total_pesewas*195+5000)/10000) filter(where status in ('test_paid','dispatched','delivered')),0)::bigint as estimated_fee_pesewas
 from public.jorsmart_test_order_summary group by 1),
enquiries as (select (created_at at time zone 'Africa/Accra')::date as day,count(*)::integer as web_enquiries,count(*) filter(where status='new')::integer as new_web_enquiries from public.jorsmart_web_test_enquiries group by 1),
alerts as (select (created_at at time zone 'Africa/Accra')::date as day,count(*)::integer as email_previews from public.jorsmart_test_alert_outbox group by 1)
select d.day,coalesce(e.web_enquiries,0) as web_enquiries,coalesce(e.new_web_enquiries,0) as new_web_enquiries,coalesce(a.email_previews,0) as email_previews,
 coalesce(o.orders_created,0) as orders_created,coalesce(o.pending_stock,0) as pending_stock,coalesce(o.pending_payment,0) as pending_payment,coalesce(o.paid_awaiting_dispatch,0) as paid_awaiting_dispatch,coalesce(o.dispatched,0) as dispatched,coalesce(o.delivered,0) as delivered,coalesce(o.cancelled_or_refunded,0) as cancelled_or_refunded,
 coalesce(o.simulated_paid_total_pesewas,0) as simulated_paid_total_pesewas,coalesce(o.simulated_supplier_cost_pesewas,0) as simulated_supplier_cost_pesewas,coalesce(o.simulated_courier_cost_pesewas,0) as simulated_courier_cost_pesewas,coalesce(o.estimated_fee_pesewas,0) as estimated_fee_pesewas,
 coalesce(o.simulated_paid_total_pesewas-o.simulated_supplier_cost_pesewas-o.simulated_courier_cost_pesewas-o.estimated_fee_pesewas,0) as estimated_net_pesewas,
 true as is_test,coalesce(o.quoted_total_pesewas,0) as quoted_total_pesewas
from days d left join orders o using(day) left join enquiries e using(day) left join alerts a using(day);
revoke all on public.jorsmart_test_daily_report from public,anon,authenticated;
grant select on public.jorsmart_test_daily_report to authenticated;

create schema jorsmart_intake_private;
revoke all on schema jorsmart_intake_private from public,anon,authenticated;
grant usage on schema jorsmart_intake_private to anon;
create function jorsmart_intake_private.receive_test_enquiry(p_token text,p_request_key uuid,p_region text,p_town text,p_items jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare item jsonb; prod record; result_items jsonb:='[]'::jsonb; item_count integer:=0; eid uuid; ref text; qty integer; sz integer; color text;
begin
 if p_token is null or length(p_token)<>64 or not exists(select 1 from jorsmart_private.web_test_intake_gate where singleton and token_hash=sha256(convert_to(p_token,'UTF8'))) then
    raise exception 'Test intake gateway authorization required.' using errcode='42501';
 end if;
 if p_request_key is null or coalesce(length(p_region),0)>60 or coalesce(length(p_town),0)>100 or p_items is null or jsonb_typeof(p_items)<>'array' then raise exception 'Invalid test enquiry.';end if;
 if jsonb_array_length(p_items) not between 1 and 20 then raise exception 'Choose 1–20 items.';end if;
 if coalesce(p_region,'')<>'' and p_region not in ('Ahafo','Ashanti','Bono','Bono East','Central','Eastern','Greater Accra','North East','Northern','Oti','Savannah','Upper East','Upper West','Volta','Western','Western North') then raise exception 'Invalid region.';end if;
 perform pg_advisory_xact_lock(360261226);
 select id,reference into eid,ref from public.jorsmart_web_test_enquiries where request_key=p_request_key;
 if found then return jsonb_build_object('reference',ref,'is_test',true,'duplicate',true);end if;
 if (select count(*) from public.jorsmart_web_test_enquiries where created_at>=now()-interval '1 minute')>=20 or
    (select count(*) from public.jorsmart_web_test_enquiries where created_at>=date_trunc('day',now() at time zone 'Africa/Accra') at time zone 'Africa/Accra')>=100
 then raise exception 'Test intake limit reached. Try again later.' using errcode='P0001';end if;
 for item in select value from jsonb_array_elements(p_items) loop
   if jsonb_typeof(item)<>'object' or coalesce(item->>'product_slug','') !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(item->>'product_slug')>200 or coalesce(item->>'size_eu','') !~ '^[0-9]{2}$' or coalesce(item->>'quantity','') !~ '^[0-9]{1,2}$' then raise exception 'Invalid item.';end if;
   qty:=(item->>'quantity')::integer;sz:=(item->>'size_eu')::integer;color:=coalesce(btrim(item->>'color_name'),'');
   if qty not between 1 and 25 or sz not between 20 and 60 or length(color)>100 then raise exception 'Invalid quantity, size or color.';end if;
   item_count:=item_count+qty;if item_count>100 then raise exception 'Test enquiry too large.';end if;
   select slug,name,price_pesewas into prod from public.jorsmart_catalog where slug=item->>'product_slug' and is_published;
   if not found then raise exception 'Product not available in catalogue.';end if;
   result_items:=result_items||jsonb_build_array(jsonb_build_object('product_slug',prod.slug,'product_name',prod.name,'size_eu',sz,'color_name',color,'quantity',qty,'displayed_price_pesewas',prod.price_pesewas));
 end loop;
 insert into public.jorsmart_web_test_enquiries(request_key,region,town,items) values(p_request_key,coalesce(p_region,''),coalesce(btrim(p_town),''),result_items) returning id,reference into eid,ref;
 insert into public.jorsmart_test_alert_outbox(enquiry_id,reference,item_count) values(eid,ref,item_count);
 return jsonb_build_object('reference',ref,'is_test',true,'duplicate',false);
end $$;
revoke all on function jorsmart_intake_private.receive_test_enquiry(text,uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function jorsmart_intake_private.receive_test_enquiry(text,uuid,text,text,jsonb) to anon;

create or replace function public.jorsmart_receive_test_enquiry(p_token text,p_request_key uuid,p_region text,p_town text,p_items jsonb)
returns jsonb language sql security invoker set search_path='' as $$
select jorsmart_intake_private.receive_test_enquiry(p_token,p_request_key,p_region,p_town,p_items)
$$;
revoke all on function public.jorsmart_receive_test_enquiry(text,uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.jorsmart_receive_test_enquiry(text,uuid,text,text,jsonb) to anon;
-- The separate gateway credential is provisioned securely; no key is in this file.
