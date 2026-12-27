-- JorSmart staging only. Records simulated manual supplier settlement; no payment provider, bank, MoMo or transfer.
create table public.jorsmart_test_supplier_settlements (
  order_id uuid primary key references public.jorsmart_order_requests(id) on delete restrict,
  supplier_paid_pesewas bigint not null check (supplier_paid_pesewas > 0),
  paid_on date not null,
  reference text not null unique check (reference ~ '^TEST-[A-Z0-9][A-Z0-9._-]{0,74}$'),
  recorded_by uuid not null default auth.uid(),
  recorded_at timestamptz not null default now(),
  is_test boolean not null default true check (is_test)
);
alter table public.jorsmart_test_supplier_settlements enable row level security;
revoke all on public.jorsmart_test_supplier_settlements from public,anon,authenticated;
grant select,insert on public.jorsmart_test_supplier_settlements to authenticated;
create policy "Staff read simulated supplier settlement"
  on public.jorsmart_test_supplier_settlements for select to authenticated
  using ((select jorsmart_private.is_catalog_staff()));
create policy "Staff record simulated supplier settlement"
  on public.jorsmart_test_supplier_settlements for insert to authenticated
  with check ((select jorsmart_private.is_catalog_staff()) and recorded_by=(select auth.uid()) and is_test);

create function jorsmart_private.guard_test_supplier_settlement()
returns trigger language plpgsql set search_path='' as $fn$
declare o record; amount bigint;
begin
  if not jorsmart_private.is_catalog_staff() or new.recorded_by is distinct from auth.uid() or not new.is_test then
    raise exception 'Staff test settlement only.' using errcode='42501';
  end if;
  select id,status,is_test,created_at,quote_basis into o from public.jorsmart_order_requests where id=new.order_id for update;
  if not found or not o.is_test or o.status not in ('test_paid','dispatched','delivered') or o.quote_basis not in ('verified','practice') or o.quote_basis is null then
    raise exception 'Customer payment must be simulated before recording supplier settlement.';
  end if;
  if new.paid_on < (o.created_at at time zone 'Africa/Accra')::date or new.paid_on > (now() at time zone 'Africa/Accra')::date then
    raise exception 'Settlement date must be between order creation and today in Ghana.';
  end if;
  select case when count(*)>0 and count(unit_cost_pesewas)=count(*) then sum(quantity*unit_cost_pesewas) end
    into amount from public.jorsmart_order_lines where order_id=new.order_id;
  if amount is null or amount<=0 or new.supplier_paid_pesewas is distinct from amount then
    raise exception 'Settlement must match the positive locked supplier cost snapshot.';
  end if;
  new.recorded_at=now();
  return new;
end $fn$;
revoke all on function jorsmart_private.guard_test_supplier_settlement() from public,anon,authenticated;
create trigger jorsmart_test_supplier_settlement_guard before insert on public.jorsmart_test_supplier_settlements
  for each row execute function jorsmart_private.guard_test_supplier_settlement();

create function public.jorsmart_record_test_supplier_settlement(p_order_id uuid,p_paid_on date,p_reference text)
returns jsonb language plpgsql set search_path='' as $fn$
declare o record; existing record; amount bigint; ref text;
begin
  if not jorsmart_private.is_catalog_staff() then raise exception 'Staff required.' using errcode='42501'; end if;
  ref=upper(btrim(p_reference));
  if p_order_id is null or p_paid_on is null or ref is null or ref !~ '^TEST-[A-Z0-9][A-Z0-9._-]{0,74}$' then
    raise exception 'Use a fictional TEST- reference and settlement date.';
  end if;
  select id,status,is_test,quote_basis into o from public.jorsmart_order_requests where id=p_order_id for update;
  if not found or not o.is_test then raise exception 'Test order not found.'; end if;
  select * into existing from public.jorsmart_test_supplier_settlements where order_id=o.id;
  if found then
    if existing.paid_on=p_paid_on and existing.reference=ref then
      return jsonb_build_object('order_id',o.id,'is_test',true,'already_recorded',true,'supplier_paid_pesewas',existing.supplier_paid_pesewas);
    end if;
    raise exception 'Supplier settlement already recorded. No duplicate is allowed.';
  end if;
  if o.status not in ('test_paid','dispatched','delivered') or o.quote_basis not in ('verified','practice') or o.quote_basis is null then
    raise exception 'Customer payment must be simulated before recording supplier settlement.';
  end if;
  select case when count(*)>0 and count(unit_cost_pesewas)=count(*) then sum(quantity*unit_cost_pesewas) end
    into amount from public.jorsmart_order_lines where order_id=o.id;
  if amount is null or amount<=0 then raise exception 'No positive supplier cost is available.'; end if;
  insert into public.jorsmart_test_supplier_settlements(order_id,supplier_paid_pesewas,paid_on,reference)
    values(o.id,amount,p_paid_on,ref);
  return jsonb_build_object('order_id',o.id,'is_test',true,'already_recorded',false,'supplier_paid_pesewas',amount);
end $fn$;
revoke all on function public.jorsmart_record_test_supplier_settlement(uuid,date,text) from public,anon,authenticated;
grant execute on function public.jorsmart_record_test_supplier_settlement(uuid,date,text) to authenticated;

create view public.jorsmart_test_order_settlement_summary with (security_invoker=true) as
select s.*,
  case when s.status in ('test_paid','dispatched','delivered') and p.order_id is null
    then s.supplier_cost_pesewas else 0 end as supplier_due_pesewas,
  coalesce(p.supplier_paid_pesewas,0) as supplier_paid_pesewas,
  p.paid_on as supplier_paid_on, p.reference as supplier_paid_reference,
  case when p.order_id is not null and s.status='test_refunded' then p.supplier_paid_pesewas else 0 end as supplier_recovery_review_pesewas
from public.jorsmart_test_order_summary s left join public.jorsmart_test_supplier_settlements p on p.order_id=s.id
where s.is_test;
revoke all on public.jorsmart_test_order_settlement_summary from public,anon,authenticated;
grant select on public.jorsmart_test_order_settlement_summary to authenticated;
