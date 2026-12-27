// Server-side domain rules for a future authenticated JorSmart API.
// Pure functions only: these do not change stock or authorize payments.
// A database transaction, trusted inventory lookup, and verified payment provider
// are required before accepting any real order.
export const ORDER_STATUS = Object.freeze({
  DRAFT: 'draft',
  PENDING_PAYMENT: 'pending_payment',
  PAID: 'paid',
  PACKING: 'packing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
});
const TRANSITIONS = Object.freeze({
  draft: ['pending_payment', 'cancelled'],
  pending_payment: ['paid', 'cancelled'],
  paid: ['packing', 'refunded'],
  packing: ['shipped', 'refunded'],
  shipped: ['delivered', 'refunded'],
  delivered: ['refunded'],
  cancelled: [],
  refunded: [],
});
const MAX_LINE_ITEMS = 50;
const MAX_UNITS_PER_LINE = 99;
const MAX_MONEY_PESewas = 9_000_000_000_000;

export function canTransition(from, to, context = {}) {
  if (!Object.hasOwn(TRANSITIONS, from) || !Object.hasOwn(TRANSITIONS, to)) return false;
  if (!TRANSITIONS[from].includes(to)) return false;
  if (to === ORDER_STATUS.PAID) return context.verifiedProviderPayment === true;
  if (to === ORDER_STATUS.REFUNDED) return context.verifiedRefund === true;
  if (to === ORDER_STATUS.SHIPPED) return context.dispatchAuthorized === true;
  return true;
}

export function normalizeOrderLines(lines) {
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > MAX_LINE_ITEMS) {
    throw new TypeError('Invalid order line count');
  }
  const seen = new Set();
  return lines.map((line) => {
    if (!line || typeof line !== 'object' || Array.isArray(line)) {
      throw new TypeError('Invalid order line');
    }
    const { variantId, quantity } = line;
    if (typeof variantId !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(variantId)) {
      throw new TypeError('Invalid variant ID');
    }
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > MAX_UNITS_PER_LINE) {
      throw new RangeError('Invalid quantity');
    }
    if (seen.has(variantId)) throw new TypeError('Duplicate variant');
    seen.add(variantId);
    return { variantId, quantity };
  });
}

export function calculateTotal(verifiedPricedLines, deliveryPesewas) {
  // Caller must source prices from an authenticated server-side catalogue.
  if (!Array.isArray(verifiedPricedLines) || !verifiedPricedLines.length || verifiedPricedLines.length > MAX_LINE_ITEMS) {
    throw new TypeError('Invalid price lines');
  }
  const validMoney = (n) => Number.isSafeInteger(n) && n >= 0 && n <= MAX_MONEY_PESewas;
  if (!validMoney(deliveryPesewas)) throw new RangeError('Invalid delivery cost');
  let subtotal = 0;
  for (const { unitPricePesewas, quantity } of verifiedPricedLines) {
    if (!validMoney(unitPricePesewas) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > MAX_UNITS_PER_LINE) {
      throw new RangeError('Invalid priced line');
    }
    const lineTotal = unitPricePesewas * quantity;
    if (!Number.isSafeInteger(lineTotal)) throw new RangeError('Amount overflow');
    subtotal += lineTotal;
    if (!Number.isSafeInteger(subtotal) || subtotal > MAX_MONEY_PESewas) throw new RangeError('Amount exceeds limit');
  }
  const total = subtotal + deliveryPesewas;
  if (!Number.isSafeInteger(total) || total > MAX_MONEY_PESewas) throw new RangeError('Amount exceeds limit');
  return { subtotalPesewas: subtotal, deliveryPesewas, totalPesewas: total, currency: 'GHS' };
}
