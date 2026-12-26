import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const schema=readFileSync(new URL('../backend/stock-reservations.sql',import.meta.url),'utf8');

test('reservation functions are invoker-only, private and explicitly denied to clients',()=>{
  assert.equal((schema.match(/security invoker/g)||[]).length,2);
  assert.match(schema,/revoke all on function jorsmart_private\.reserve_order_stock\(uuid\) from public, anon, authenticated/);
  assert.match(schema,/revoke all on function jorsmart_private\.release_cancelled_order_stock\(uuid\) from public, anon, authenticated/);
});
test('stock reservation is atomic and rejects incorrect price or unavailable stock',()=>{
  assert.match(schema,/for update/);
  assert.match(schema,/v\.stock_on_hand - v\.stock_reserved >= v_item\.quantity/);
  assert.match(schema,/v\.unit_price_pesewas = v_item\.unit_price_pesewas/);
  assert.match(schema,/Order inventory has already been reserved/);
  assert.match(schema,/Order must contain between 1 and 50 lines/);
});
test('cancellation releases only unreleased stock for cancelled orders',()=>{
  assert.match(schema,/v_status <> 'cancelled'/);
  assert.match(schema,/r\.released_at is null/);
  assert.match(schema,/stock_reserved = stock_reserved - v_row\.quantity/);
});
