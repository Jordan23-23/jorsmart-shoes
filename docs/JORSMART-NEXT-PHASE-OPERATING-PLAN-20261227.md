# JorSmart next-phase operating plan — 2026-12-27

**Staging only; no live checkout, no DNS changes, no paid or external actions without approval.**

## Confirmed business decisions
- Abwoy is the supplier; customer payment is received entirely by Jordan/JorSmart. Do **not** create or send an automatic Paystack supplier split or transfer. Jordan manually settles the supplier cost for ordered pairs.
- Current approved gross markup: GH₵50 per pair over quoted Abwoy cost. For the 18 numbered products with supplier quotes, the retail prices were saved and verified in staging. #19 Royal Blue Knit Slip-On and #20 Suede Lace-Up remain unpriced. Class was an existing unrelated practice listing and was untouched.
- Supplier costs, margins, payable obligations and payment references are staff-private. The catalogue exposes only retail prices and permitted public product fields. Stock, size and supplier availability confirmations are still required.
- Jordan says quality is assured and delivery is free. The geographic coverage of free delivery and who bears the actual courier cost are not yet confirmed. Do not publish a nationwide-free claim, promise a date or assert authentic luxury provenance without supporting evidence. Confirm defective item replacement, returns and cancellation/refund procedures.

## Manual settlement and order lifecycle
1. Receive an order enquiry; confirm requested pair, variant, EU size, quantity and fresh stock with Abwoy. Quote retail total and delivery terms before acceptance.
2. Customer payment goes only to JorSmart's verified merchant account, once explicitly approved and provider sandbox tests pass; verify payment server-side and use idempotent order references.
3. Snapshot supplier amount due per line (confirmed unit cost × quantity), delivery charged and courier actual cost. Keep payment processing fees separate. Net operating margin = customer payment - supplier cost - courier actual cost - processing fees - refunds/other applicable expenses.
4. Track supplier amount due vs manually settled in Studio; record date and reference, never trigger a transfer. Do not count supplier payout as a second expense if supplier cost was already recognized in margin. Do not assume settlement before Jordan actually pays.
5. Manage dispatch, delivered status and returns; if an order is cancelled or partly refunded after supplier settlement, reconcile any supplier credit or refund manually; never silently erase payment history, pay supplier twice, or count refunded sales as revenue.
6. Staging simulations use clearly labeled test-only values and cannot generate real notifications, orders or cash movements. Customer PII and supplier costs remain in private Studio.

## Notifications and growth
- Instant order email (draft only, not sent): subject `JorSmart – New order enquiry {reference}`. Body: `A new enquiry needs your review. Reference: {reference}. Items: {item_count}. Status: Stock confirmation required. Review the order securely in Storefront Studio: https://storefront-studio-jordan.williamsbanie.chatgpt.site`. Do not put customer phone/address or supplier costs in email. Private report at 19:00 Africa/Accra is scheduled, test-only until live schema and launch are explicitly approved. Real email delivery still needs authorized free sender mechanism, verified recipient, approval and a single safe test.
- Phase 2 growth: prioritize verified stock and stronger-priced styles (#6, #7, #11, #13), collect genuine reviews only after actual delivered orders; opt-in new arrivals/restock, measure enquiries/conversions and use margin-safe promotions. Do not invent reviews, stock, product quality claims, or sales.
- Launch gates: supplier prices for #19–20; size/color/stock and provenance; exact free delivery coverage/cost allocation; approved business identity/returns/privacy policies and any required compliance; verified owner access and end-to-end test; clear draft PR safety checks; separate approval to configure shop.jorsmart.com and go live. Paystack activation separately approved after sandbox test; no supplier split.
