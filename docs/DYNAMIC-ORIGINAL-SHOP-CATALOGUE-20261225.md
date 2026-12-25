# JorSmart original boutique — dynamic staging catalogue integration
Date: 2026-12-25

## Implemented and deployed
The preferred staging original boutique route `https://jorsmart-staging.jorsmart.workers.dev/original/` now renders the **Shop collection** grid from the authoritative staging Supabase `public.jorsmart_catalog` API at `/api/catalog`, instead of maintaining the original static main collection cards as an independent source.

- `/new-arrivals.js` updated to `JORSMART_DYNAMIC_CATALOGUE_V2`, read by original boutique.
- Grid draws **all published catalogue products** in the original collection layout, not an extra separate New Arrivals grid.
- When staff add a new product and publish it, it will appear in that Shop collection on page load or after browser focus refresh.
- When staff unpublish or permanently delete a product row, it disappears from the published Shop collection on page reload (and browser focus refresh).
- Names, photos, categories, optional verified EU sizes, and optional GHS price read from Supabase. Missing prices display as “Price on request”; unknown EU sizes indicate confirm availability.
- Search and existing category filters are observed and applied to dynamic product cards.
- Customer can open a product detail and add an EU-size selection to the staging enquiry bag; the bag can generate a WhatsApp enquiry to **050 752 5267**, with checkout disabled. This is a separate supplemental bag for dynamic collection cards and may not be fully unified with original hardcoded showroom cart items.
- Existing built-in showroom, spotlight, hero and immersive visuals remain preserved to avoid remaking the original design. Their featured/hardcoded static items are **not yet guaranteed to track catalogue deletion**. This is an explicit remaining limitation.

## Technical check
Cloudflare API Worker PUT succeeded, followed by GET readback verifying:
- Dynamic script marker, grid rendering, mutation observer, data fetch, filter hooks, WhatsApp number and supplemental bag.
- Existing `Add new shoe` and delete admin controls, image upload via `jorsmart-product-photos`, existing authentication.
- Three rate-limiting bindings, two Supabase bindings and original asset binding `ORIGINAL_ASSETS` retained.
- `checkoutEnabled:false`, no live payments.
- Source still contains original boutique HTML.
- Supabase counts 22 total / 22 published; none of the original prices or EU sizes were edited.

## Verification limitations
No external browser/HTTP request to staging works from the current tool environment; normal visual rendering, shopping bag interoperation, photo upload and additions/deletions still require acceptance testing from the owner's iPhone. **Do not delete a real product just to test.** A safe owner test is to add a new product as draft with its real photo, then publish it only if ready and confirm the new Shop card appears.

## Preservation
Do not alter `jorsmart.com` production, the original ChatGPT Sites preview, DNS, payments, unrelated projects, approved WhatsApp `050 752 5267`, or any of the 22 existing product prices/EU sizes. No paid upgrade or live checkout was enabled.

## Status
**Deployed to staging; main Shop collection synchronized. Hardcoded showroom/spotlight synchronization and true single-cart integration are remaining engineering and owner-browser acceptance gates.**
