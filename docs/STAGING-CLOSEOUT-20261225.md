# JorSmart — Staging development close-out (2026-12-25)

## Outcome
Staging-only development completed to the safe point approved by the owner. The accepted original boutique remains fully isolated from the experimental dynamic storefront. The user confirmed the original boutique navigation, product taps/details and shopping bag worked after the rollback; later confirmed the isolated catalogue lab showed shoes and tapping them worked.

### URLs
- Original accepted staging boutique: https://jorsmart-staging.jorsmart.workers.dev/original/
- Isolated dynamic catalogue preview: https://jorsmart-staging.jorsmart.workers.dev/catalogue-lab/
- Staff admin (existing shoes and new-stock workflow): https://jorsmart-staging.jorsmart.workers.dev/admin
- No changes to production https://jorsmart.com or original ChatGPT Sites preview.

## Features implemented
1. Existing staff login/logout, account recovery, session-expiry UI guard and per-IP rate limiting.
2. Existing staff product editor: verified name/category, prices and sizes editable only when owner chooses.
3. Staging Add New Product: JPG/PNG/WebP photo upload into staff-protected Supabase Storage bucket (5MB cap), name, category, optional sizes/price, publish or save draft.
4. Staging Unpublish: reversible removal from public Supabase catalogue.
5. Staging Delete Product: authenticated staff endpoint and explicit two-step confirmation with the exact product name in the admin UI; deletes only the catalogue row. Does not automatically remove storage objects.
6. Isolated /catalogue-lab/ preview: loads published Supabase rows, makes published catalogue searchable/filterable, displays product details, bag, WhatsApp enquiries and refreshes when Safari page regains focus.
7. **2026-12-25 final lab fix JORSMART_LAB_RECONCILE_V3:** rerenders edited product name/category/photo/price/EU sizes even if slugs stay the same; clears the lab's products/bag on catalogue failure rather than showing stale deleted items; refreshes when tab becomes visible or window refocuses; corrects admin's post-add draft/published success message.
8. Original accepted boutique retains its original standalone app.js with original three-view UI mechanics: it is NOT replaced by the experimental lab.

## Verification completed
- Cloudflare Worker PUT returned success. Subsequent GET of Worker JS and settings confirmed lab routes, code markers, original boutique still running only original app.js, original asset binding, all three previous rate-limit bindings, two Supabase configuration bindings, and disabled checkout.
- Read-only staging Supabase SQL confirmed 22 rows, all published; 22 prices NULL and 22 EU-size arrays blank, all intentionally preserved.
- Approved WhatsApp 050 752 5267 is present; old number absent.
- Supabase security advisor still shows one warning: leaked-password protection disabled on Free plan.
- Web crawler cannot directly visit workers.dev from the current runtime. User's iPhone acceptance covers previous lab product visibility and tapping, not the latest minor refresh changes.
- No actual records created, deleted or edited during this final close-out. No prices or sizes set.

## Intentionally deferred or pending acceptance
- **Three distinct photos for every database-managed product**: current database contains one image_path per product; the original gallery controls remain untouched. Do not manufacture secondary photos. User previously chose to leave gallery differences alone for now. Lab details currently show the single available uploaded photo.
- Actual E2E new-product upload, publish/unpublish and delete using a *temporary test product* has not been conducted with owner credentials. Confirm via iPhone when owner has a real or disposable new product to upload; do not delete original 22 to test.
- Replacing original accepted /original/ with dynamic Lab: **not done**. Owner approval and photo/gallery/interaction parity needed before promotion.
- Prices, EU sizes, physical stock checks, real orders, delivery and payment integration intentionally postponed.
- Supabase leaked-password-protection requiring upgraded plan, password-recovery email OTP complete test, JWT immediate revocation negative tests, and 429 stress test not closed.
- Production, DNS, paid services, ChatGPT Sites original, CediConnect and other projects intentionally untouched.

## Release disposition
**Accepted original storefront: maintained in working staging state.**
**Experimental dynamic preview: available separately and product-management code ready for owner E2E use.**
**Public launch: NOT authorized or claimed complete.**
