# JorSmart connected boutique usability pass — 25 Dec 2026

Scope: staging only. No DNS, live payments, production or Supabase schema changes. Original /original/ assets and renderer and catalogue lab left unchanged. All six Worker bindings retained. Latest Worker update 17:27:50 UTC.

## Improvements
- /boutique-connected-preview/ loads /connected-boutique-ux.js, kept here as [connected-boutique-ux-20261225.js](./connected-boutique-ux-20261225.js). The Worker serves it as a dedicated JS constant/route.
- Navigation stays on the connected preview despite the /original/ asset base. The preview's anchors for sections and logo point to the preview. Original animation and showroom assets retained.
- Spotlight and showroom now use the published staging catalogue; featured product and showroom links open the current listing, no stale sample catalogue in those displays.
- Search includes all available color options, result count, category selection and contextual reset.
- Theme-aware warm card styling, unfiltered photos, responsive grid, reduced-motion support, focus outlines, large tap targets, labelled size/color controls.
- One main photo with reference-color note, full photo link and zoom. No fabricated view added. Native share attempts photo attachment where supported; direct WhatsApp uses absolute photo/product links and selected color/size. Bag enquiry includes each product's photo URL and selected color/size.
- Explicit color selection and size validation; empty and nonempty bag use the same connected dialog. Unknown stock and price remain clearly pending.

## Verified in live Chrome
- 20 visible styles, two merged pairs retained; 22 DB records (two unpublished duplicates).
- Shop keeps preview URL; Burgundy finds only matching patent loafer; clear resets 20.
- Lace-up black / EU 42 validated, correct individual and bag WhatsApp draft values including absolute photo links; removed test item; none sent.
- Showroom dress section 11 live styles; patent loafer opened with both choices; Browse this collection kept preview and filtered 11.
- Light, dark, and system theme switch; image filter none for light/dark/system. Final second update confirmed new copy and only contextual reset in live browser.
- Node syntax checks passed; Worker PUT and GET confirmed source and six bindings.
- Actual iPhone Safari acceptance and uploading real new product still to check; browser tested at desktop viewport only. Native file sharing needs physical mobile device confirmation. Original three-view gallery remains intact on /original/; connected product dialog provides main photo and zoom, not multiview parity. Do not switch original/production until owner approves and these checks are satisfied.

## Reconstruction
For the connected preview only, replace its old /catalogue-lab.js injection with /connected-boutique-ux.js; serve this file as same-origin application/javascript and no-store. Rewrite #section links and /original/#top for this preview; keep /original/ base for assets. Simplify preview copy and remove developer-only inset, leave /original/ route and assets unchanged. Do not set payments live. Treat the existing Cloudflare version as source of truth for its other features; never overwrite with earlier Worker snapshots.

## Follow-up reliability pass — 17:31 UTC
- Shopping bag stores only non-sensitive product slug, color, size and quantity locally on device; quantities editable and survive reload. Stale options cannot be submitted; catalogue outage retains the saved bag, no orders/payments sent.
- Common synonyms: slippers/slides/sandals, sneakers/trainers/casual, dress/formal/loafers. Search slippers returned five appropriate styles.
- For the two owner-approved color pairs, selecting Black or Burgundy/White uses its existing matching product photo and absolute photo link in WhatsApp and bag. One listing, no future per-color photo upload required; optional reference photo fallback for all other listings. Only use known mappings when the representative image matches the expected original path.
- Live browser verified Black EU42 correct photo URL, Qty 2 persisted after reload; bag WhatsApp draft included quantity and exact photo; test removed. Burgundy/White alternate image loaded (1552px), matching enquiry link. No messages sent. No changes to production, original boutique, other Workers, or databases.
