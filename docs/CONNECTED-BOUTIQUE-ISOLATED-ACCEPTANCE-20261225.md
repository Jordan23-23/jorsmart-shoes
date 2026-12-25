# JorSmart connected boutique — isolated staging acceptance preview
Date: 2026-12-25

## Deployed in Worker
- Preview: https://jorsmart-staging.jorsmart.workers.dev/boutique-connected-preview/
- Read-only diagnostic: https://jorsmart-staging.jorsmart.workers.dev/boutique-connection-readiness
- Approved, unchanged original: https://jorsmart-staging.jorsmart.workers.dev/original/
- Admin: https://jorsmart-staging.jorsmart.workers.dev/admin

The connected preview is the preserved original boutique HTML with a separate staging catalogue script, same approach as the previously user-tested catalogue lab. It displays published Supabase catalogue items, manually grouped colors, direct WhatsApp links and live bag as an isolated acceptance candidate. Its Shop section clearly labels itself as a connected-catalogue preview.

The diagnostic uses public read-only staging Supabase rows to report total published, count of visible style groups, unverified prices/sizes and missing photo references. The URL is a report, not a mutating action.

## Verification
Worker PUT returned success; GET source/settings confirmed the new isolated route, diagnostic route, unchanged original script references, admin back link, color grouping, theme light-mode image filter fix, original assets binding, all 3 rate limit bindings, and disabled checkout. Supabase SQL confirmed 22 rows, 22 published, none grouped automatically.

## Important limitations
This is not a true one-renderer original-app adapter. The immutable original Cloudflare static asset `/original/app.js` was not retrievable through the connected Cloudflare management API, so the isolated preview still overlays its live Shop renderer on the original app. The owner previously confirmed product tap/display working in catalogue lab, but complete interaction parity with original gallery and bag is NOT yet verified; a previous overlay attempt on /original/ broke taps, so do NOT transfer this to original without testing and explicit approval.

A product with only one authentic uploaded image should not claim 3 real photos. No prices/sizes were guessed; no existing products were mutated. No production, DNS or payment changes.

## Acceptance steps for owner
1. Open new preview on iPhone, scroll to Shop, confirm all 22 published product entries represented (color-grouping reduces number of style cards only after manual assignment).
2. Select shoes and test product detail, optional color dropdown, search/filter, bag, WhatsApp (without sending a customer message).
3. Check original design sections (hero, showroom, nav) still work, gallery pictures are genuine and original three views remain accessible where available.
4. Return to admin, add/publish a genuine new shoe, and reload the preview. Never create synthetic inventory or delete any of the original 22 for tests.
5. Verify Light/Dark/System photo colors and Safari back/forward.

## Release gate
Original boutique untouched. No production launch. The isolated preview is subject to iPhone acceptance, a one-renderer fix for event collision risk, and gallery parity before any switch.
