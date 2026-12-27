-- REVIEW-ONLY JorSmart inventory transactions. DO NOT APPLY TO PRODUCTION.
-- Requires backend/schema-blueprint.sql and a privileged, server-only DB role.
-- Operators must call functions inside a transaction with their order state update.
begin;
create table if not exists jorsmart_private.stock_reservations (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null unique references jorsmart_private.order_items(id) on delete restrict,
  variant_id uuid not null references jorsmart_private.variants(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 99),
  created_at timestamptz not null default now(),
  released_at timestamptz,
  constraint release_after_creation check (released_at is null or released_at >= created_at)
);
alter table jorsmart_private.stock_reservations enable row level security;
revoke all on jorsmart_private.stock_reservations from public, anon, authenticated;

-- A single transaction either reserves every order line or reserves none.
-- Lock the order to serialize repeated reserve/release calls for the same order.
create or replace function jorsmart_private.reserve_order_stock(p_order_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_status text;
  v_item record;
  v_count integer := 0;
begin
  select status into v_status
    from jorsmart_private.orders
    where id = p_order_id
    for update;
  if not found or v_status <> 'draft' then
    raise exception 'Order is not eligible for stock reservation';
  end if;
  if exists (
    select 1 from jorsmart_private.stock_reservations r
    join jorsmart_private.order_items i on i.id = r.order_item_id
    where i.order_id = p_order_id
  ) then
    raise exception 'Order inventory has already been reserved';
  end if;
  for v_item in
    select i.id as order_item_id, i.variant_id, i.quantity, i.unit_price_pesewas
    from jorsmart_private.order_items i
    where i.order_id = p_order_id
    order by i.variant_id, i.id
  loop
    v_count := v_count + 1;
    update jorsmart_private.variants v
      set stock_reserved = v.stock_reserved + v_item.quantity
      from jorsmart_private.products p
      where v.id = v_item.variant_id
        and p.id = v.product_id
        and p.active = true
        and v.active = true
        and v.unit_price_pesewas is not null
        and v.unit_price_pesewas = v_item.unit_price_pesewas
        and v.stock_on_hand - v.stock_reserved >= v_item.quantity;
    if not found then
      raise exception 'Product unavailable, out of stock, or price mismatch';
    end if;
    insert into jorsmart_private.stock_reservations(order_item_id, variant_id, quantity)
      values (v_item.order_item_id, v_item.variant_id, v_item.quantity);
  end loop;
  if v_count = 0 or v_count > 50 then
    raise exception 'Order must contain between 1 and 50 lines';
  end if;
end;
$$;

-- Release only a cancelled order, once per reservation.
-- Do NOT call for already dispatched orders, and never treat this as a refund.
create or replace function jorsmart_private.release_cancelled_order_stock(p_order_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_status text;
  v_row record;
begin
  select status into v_status
    from jorsmart_private.orders
    where id = p_order_id for update;
  if not found or v_status <> 'cancelled' then
    raise exception 'Only cancelled orders may release held stock';
  end if;
  for v_row in
    select r.id, r.variant_id, r.quantity
    from jorsmart_private.stock_reservations r
    join jorsmart_private.order_items i on i.id = r.order_item_id
    where i.order_id = p_order_id and r.released_at is null
    order by r.variant_id, r.id
    for update of r
  loop
    update jorsmart_private.variants
      set stock_reserved = stock_reserved - v_row.quantity
      where id = v_row.variant_id and stock_reserved >= v_row.quantity;
    if not found then raise exception 'Reservation invariant violated'; end if;
    update jorsmart_private.stock_reservations
      set released_at = now()
      where id = v_row.id and released_at is null;
  end loop;
end;
$$;

revoke all on function jorsmart_private.reserve_order_stock(uuid) from public, anon, authenticated;
revoke all on function jorsmart_private.release_cancelled_order_stock(uuid) from public, anon, authenticated;
commit;

-- NOT IMPLEMENTED: fulfillment stock decrement, returns, partial shipment,
-- verified payment webhook, inventory synchronization, and payment expiration.
-- These must be implemented and transaction-tested before live checkout.
