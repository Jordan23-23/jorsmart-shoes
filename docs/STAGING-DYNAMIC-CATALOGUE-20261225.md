# JorSmart — dynamic staging catalogue integration
Date: 2026-12-25

## Staging integration
Original boutique staging: https://jorsmart-staging.jorsmart.workers.dev/original/
Admin: https://jorsmart-staging.jorsmart.workers.dev/admin

The deployed Cloudflare Worker contains two complementary catalogue integrations:
1. `JORSMART_LIVE_CATALOG_V1` replaces the original storefront's embedded `PRODUCTS` constant in `/original/app.js` with currently published Supabase staging catalogue records before the original application initializes, preserving the surrounding original JS UI.
2. `JORSMART_DYNAMIC_CATALOGUE_V2` refreshes the original Shop collection against `GET /api/catalog`, renders current published products, and connects a staging-only WhatsApp enquiry bag. It re-renders when the data changes on page reload / visibility refresh. An unpublished/deleted record is absent from the list.

Existing admin `JORSMART_NEW_PRODUCT_V1` provides:
- Upload JPEG/PNG/WebP image to staff-protected staging Supabase Storage bucket.
- Create a draft or published product.
- Unpublish product (reversible), or permanently delete a product after typing the exact name and confirmation.
- Staff membership and RLS protections for database mutations.

## Additional safeguard applied in this review
`JORSMART_FAIL_CLOSED_CATALOG_V1`: if Supabase catalogue retrieval fails while serving `/original/app.js`, replace original hardcoded `PRODUCTS` with an empty array, instead of serving stale static products. This prevents deleted products from reappearing during a staging catalogue outage. The original JS UI remains served; unavailable catalogue means no purchasable product data.

## Readback verification
Cloudflare deployment returned success. Subsequent source/settings GET verified all three markers, original static asset binding `ORIGINAL_ASSETS`, three edge rate limit bindings, two original Supabase bindings, correct WhatsApp 233507525267, and disabled checkout. Supabase still has 22 published records; 22 prices and sizes intentionally unverified and unchanged. Nothing was added or deleted in production or staging during this test.

## Important limitations
- **Staging-only.** Not integrated into production `jorsmart.com` or the separate original ChatGPT Sites preview.
- Real browser acceptance for new uploads, deleted records and all original showroom secondary/featured elements remains outstanding. The main **Shop collection** is data-driven; decorative static hero, spotlight or showroom imagery may still show original promotional footwear. Do not represent decorative displays as authoritative stock.
- The per-request dynamic `/original/app.js` transformation relies on the original app containing a `const PRODUCTS = [...] ;` declaration; a real HTTP smoke test was unavailable from the tool runtime. Cloudflare source readback confirms deployment, not full end-to-end functionality.
- If the Supabase API is unavailable, the original catalogue must not silently repopulate with deleted items.
- Checkout remains off; no new costs or account plan changes.

## Owner acceptance checks
1. Load boutique staging's Shop collection on iPhone and verify catalogue cards appear with expected current styles and photos.
2. Add a test shoe with photo using staff dashboard and publish it. Reload boutique and verify it appears.
3. Unpublish the test shoe, reload boutique and verify it disappears; republish if desired.
4. Delete **only the test shoe**, use the two-step confirmation, reload boutique and confirm it does not reappear.
5. Verify original bag and WhatsApp enquiry remain working. Do not delete an existing product for a test.

## Preservation
Keep approved original design, WhatsApp **050 752 5267**, 22 original products and their deferred prices/sizes, production, DNS, ChatGPT Sites, and all payment processing unchanged.
