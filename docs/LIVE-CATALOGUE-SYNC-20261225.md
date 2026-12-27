# JorSmart original boutique — live catalogue synchronization
Date: 2026-12-25

## Deployed to staging
Cloudflare Worker `jorsmart-staging` now intercepts `GET /original/app.js` before the original static-asset route:
1. Fetches the original recovered app.js from the existing `ORIGINAL_ASSETS` binding.
2. Fetches only published product rows from staging Supabase `jorsmart_catalog` (slug, name, category, image_path, sizes_eu, price_pesewas).
3. Validates rows and transforms them into the existing storefront app's `PRODUCTS` object schema.
4. Replaces the app.js product array at request time, then serves the original app.js with `Cache-Control: no-store`.
5. Existing app.js then builds its **original product grid, detail view, and cart** from the database-backed product array. This means published additions appear in the main collection and unpublishing/deletion removes them from the next storefront reload, not just a separate arrivals strip.
6. Existing product records and paths are mapped: `/images/...` becomes relative `images/...`; public Supabase Storage URLs remain absolute. Prices convert from pesewas to GHS. EU sizes are included in each product object.

If the database or script pattern cannot be read, Worker serves the original static app.js unchanged as a safe fallback. No new product is created or removed by this deployment.

## UI cleanup
Removed the interim supplementary `/new-arrivals.js` injection from the original boutique HTML, so the main catalogue is the single product display. Original product gallery HTML, dialogs, CSS and static assets remain untouched.

## Health check endpoint
`GET /catalog-sync-status` reports only:
- whether the recovered app.js asset is available;
- whether the expected PRODUCTS array was detected;
- published product count;
- staging scope.
It exposes no names, photos, credentials, or personal information.

## Post-deployment configuration checks
- Cloudflare Worker upload succeeded; readback confirms both live-catalog and status routes.
- Existing `ORIGINAL_ASSETS` binding preserved.
- Three admin rate-limit bindings preserved.
- Both Supabase URL and publishable-key bindings preserved.
- Existing original storefront grid, product detail dialog, and cart dialog still present in HTML.
- Original boutique has no interim new-arrivals script reference.
- Staging Supabase catalogue currently has 22 records; prior read confirmed all 22 published. No product data edited or deleted.
- Checkout remains disabled. Approved WhatsApp number `050 752 5267` remains present; old number remains absent.
- No production domain, DNS, payment, CediConnect, original site, or other database changes.

## Acceptance still required on owner iPhone
1. Open `https://jorsmart-staging.jorsmart.workers.dev/catalog-sync-status`; expect `dynamicCatalogue: true` and `publishedProducts: 22`.
2. Reload `https://jorsmart-staging.jorsmart.workers.dev/original/`; the existing 22 products should appear in the original collection grid with existing modal/cart behavior.
3. Add a real new shoe only when ready, then reload storefront; verify it appears in the same grid.
4. Unpublish that shoe in admin and reload; verify it disappears.
5. Permanent delete only after explicit product-level decision; deletion is irreversible and should not be used as the test.

## Known limitation
The original hero / virtual showroom decorative feature may still use curated static showcase entries, while the main collection, detail modal and cart use the live database product array. The product grid is the authoritative shopping catalogue. Do not promise that deleting a database product removes any independent hero/showroom decorative references until those are separately tied to the catalogue.

## Scope
Staging only. No existing 22 products, prices, EU sizes, WhatsApp, design, DNS, production website or payments changed. No purchase or plan upgrade.
