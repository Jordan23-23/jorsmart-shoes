# JorSmart next launch gate — read-only staging review
Date: 2026-12-25

## User acceptance
The owner confirmed on iPhone that original recovered storefront, shopping bag, and WhatsApp enquiry work. Existing WhatsApp number **050 752 5267** is approved and must remain untouched. Prices and sizes are explicitly deferred; do not edit them.

## Verified on connected systems
- Cloudflare Worker `jorsmart-staging` source includes original storefront, staging noindex directives, health flag `checkoutEnabled:false`, admin login, logout, recovery and recovery/verify, and staff-protected catalog endpoint. Current auth recovery is an **email verification code** flow, not the older URL exchange flow.
- Current Worker source contains the approved WhatsApp international number `233507525267` and no occurrences of the outdated `233558102770`.
- Admin catalogue API requires a bearer token and validates `jorsmart_is_catalog_staff` for GET and PATCH; API additionally relies on Supabase RLS.
- Supabase has 22 published catalog records, **all 22 with no price verification and no verified EU sizes**. No changes made.
- Latest GitHub CI on development branch passed for commit `e553a25278a3ae44fc99c218832754153b17c1ee` at time of review.
- Supabase adviser still flags disabled leaked-password protection. Free-plan limitations require security signoff or stronger compensating controls before public launch.

## Still not independently verified
- Live external browser request/HTTP response for all routes and current Worker deployment.
- Failed-login throttling and brute-force defenses end to end. Supabase Auth may impose limits, but no dedicated edge login throttle was verified.
- Password recovery end to end; don't repeatedly request emails because of quotas.
- Customer-supplied inventory availability/prices/sizes; user explicitly deferred this work.

## Release status
**STAGING ONLY. DO NOT LAUNCH PRODUCTION.** No production domain, DNS, payment, prices, sizes, WhatsApp, or CediConnect changes authorized.
