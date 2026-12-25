import test from 'node:test';
import assert from 'node:assert/strict';
import { canTransition, normalizeOrderLines, calculateTotal } from '../backend/order-rules.mjs';

const ID = 'd87dcfa9-2de2-48b2-95c5-46d978079f6c';
const ID2 = 'f83f5bd8-c289-48dd-b6c2-b4c1d6df7cab';

test('orders cannot self-authorize paid status', () => {
  assert.equal(canTransition('pending_payment', 'paid'), false);
  assert.equal(canTransition('pending_payment', 'paid', { verifiedProviderPayment: false }), false);
  assert.equal(canTransition('pending_payment', 'paid', { verifiedProviderPayment: true }), true);
  assert.equal(canTransition('draft', 'paid', { verifiedProviderPayment: true }), false);
});

test('refund and dispatch need their own trusted authorization', () => {
  assert.equal(canTransition('paid', 'refunded'), false);
  assert.equal(canTransition('paid', 'refunded', { verifiedRefund: true }), true);
  assert.equal(canTransition('packing', 'shipped'), false);
  assert.equal(canTransition('packing', 'shipped', { dispatchAuthorized: true }), true);
  assert.equal(canTransition('cancelled', 'paid', { verifiedProviderPayment: true }), false);
});

test('valid enquiry lines normalize without customer-controlled prices', () => {
  assert.deepEqual(normalizeOrderLines([{ variantId: ID, quantity: 2 }]), [{ variantId: ID, quantity: 2 }]);
  assert.deepEqual(normalizeOrderLines([{ variantId: ID, quantity: 1 },{ variantId: ID2, quantity: 1 }]).length, 2);
});
test('invalid quantities and repeated variants are rejected', () => {
  for (const quantity of [0, -1, 1.5, 100, Infinity, '2']) {
    assert.throws(() => normalizeOrderLines([{ variantId: ID, quantity }]));
  }
  assert.throws(() => normalizeOrderLines([{ variantId: ID, quantity: 1 },{ variantId: ID, quantity: 2 }]));
  assert.throws(() => normalizeOrderLines(Array.from({length:51}, () => ({ variantId: ID, quantity:1 }))));
});

test('totals use integer pesewas and return consistent currency', () => {
  assert.deepEqual(calculateTotal([{unitPricePesewas:12050,quantity:2}],1500),{
    subtotalPesewas:24100,deliveryPesewas:1500,totalPesewas:25600,currency:'GHS'
  });
});
test('overflow, negative prices and invalid amounts fail closed', () => {
  assert.throws(() => calculateTotal([{unitPricePesewas:-1,quantity:1}],0));
  assert.throws(() => calculateTotal([{unitPricePesewas:100,quantity:1}],0.5));
  assert.throws(() => calculateTotal([{unitPricePesewas:9_000_000_000_000,quantity:2}],0));
  assert.throws(() => calculateTotal([{unitPricePesewas:100,quantity:1}],-50));
});
