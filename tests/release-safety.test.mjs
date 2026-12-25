import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const js = readFileSync(new URL('../script.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sql = readFileSync(new URL('../backend/schema-blueprint.sql', import.meta.url), 'utf8');

test('displayed shoe sizes are EU not UK labels', () => {
  for (let size = 40; size <= 46; size++) assert.ok(js.includes(`"EU ${size}"`));
  assert.doesNotMatch(js, /"UK (?:40|41|42|43|44|45|46)"/);
});
test('cart validates whole-number quantities with an upper bound', () => {
  assert.match(js, /Number\.isSafeInteger\(value\).*value <= 99/);
  assert.match(js, /value\.length > 500/);
  assert.match(js, /max="99"/);
});
test('WhatsApp enquiries do not claim an order has been paid', () => {
  assert.match(html, /This is an enquiry, not a paid order/);
  assert.match(html, /Never share a Mobile Money PIN or OTP/);
});
test('price is explicitly unknown until provided', () => {
  assert.match(js, /price: null/);
  assert.match(js, /Prices confirmed on WhatsApp/);
});
test('backend blueprint separates private tables from browser API', () => {
  assert.match(sql, /create schema if not exists jorsmart_private/);
  assert.match(sql, /revoke all on schema jorsmart_private from public, anon, authenticated/);
  assert.equal((sql.match(/enable row level security;/g) || []).length, 7);
});
test('payment events are uniquely keyed for deduplication', () => {
  assert.match(sql, /unique \(provider, provider_event_id\)/);
  assert.match(sql, /verified boolean not null default false/);
});
test('stock and order amounts have database constraints', () => {
  assert.match(sql, /stock_reserved <= stock_on_hand/);
  assert.match(sql, /check \(quantity between 1 and 99\)/);
  assert.match(sql, /unit_price_pesewas bigint/);
});

test('blueprint has complete customer and order declarations', () => {
  const expected = ['products', 'variants', 'customers', 'orders', 'order_items', 'payment_events', 'audit_events'];
  for (const table of expected) {
    assert.ok(sql.includes('create table if not exists jorsmart_private.' + table + ' ('), table);
  }
  assert.equal((sql.match(/create table if not exists /g) || []).length, expected.length);
  assert.ok(sql.includes('constraint customer_contact_present check'));
  assert.ok(sql.includes('customer_id uuid references jorsmart_private.customers'));
  assert.ok(sql.includes('whatsapp_e164 text check'));
  assert.ok(sql.includes("check (status in ('draft','pending_payment'"));
});
