# JorSmart staging — Add New Product and Delete Product
Date: 2026-12-25

## Delivered to staging
Existing Worker: `jorsmart-staging.jorsmart.workers.dev`. No new hosting project, paid service or production change.

- Staff admin at `/admin` now includes **Add new shoe** form: name, category, iPhone image upload (JPG/PNG/WebP max 5 MB), optional price in GHS, optional verified EU sizes and publish checkbox.
- Staff dashboard now includes **Delete selected product permanently** with explicit two-step confirmation (type full product name and confirm). **Unpublish** remains the reversible alternative for temporary stockouts.
- New images use public Supabase Storage bucket `jorsmart-product-photos` in staging with authenticated staff-only INSERT policy. Image URLs are used only for approved new products.
- New staging products create draft rows in `public.jorsmart_catalog` then optionally publish. Server enforces staff membership, valid values and image origin. New arrivals display under the original boutique's existing collection grid, with WhatsApp enquiry to **050 752 5267** and no live checkout.
- New product deletion removes a staging catalogue row. **Important limitation:** previously existing products that are hardcoded into the recovered original showroom can still appear in the original static boutique even after their separate catalogue row is deleted. Do not claim deletion removes static showroom artwork. The addition/removal workflow is authoritative for the new-arrivals supplement and staging API, not the full existing static gallery.
- No real products were added or deleted by this deployment.

## Database changes
1. New storage bucket `jorsmart-product-photos`, public read, max 5 MB, limited to JPEG/PNG/WebP.
2. RLS storage object INSERT policy restricted to JorSmart catalogue staff; SELECT metadata for staff.
3. RLS catalogue INSERT policy restricted to assigned staff and draft status `is_published=false`. Column-level INSERT grants to authenticated staff only through RLS. New records can subsequently be published via existing staff UPDATE policy.
4. RLS catalogue DELETE policy restricted to staff; DELETE permission for authenticated role only through RLS.
5. Existing catalogue UPDATE policy and anonymous published-only SELECT preserved.

## Verified
- Cloudflare Worker PUT succeeded; readback confirms new admin form and JS routes, new-arrivals script, protected upload/create/delete API, original site HTML, assets binding, three prior edge rate-limit bindings and Supabase bindings.
- Supabase bucket and staff-only storage policies verified.
- Staging catalogue still contains 22 products, with all 22 unverified prices and sizes untouched.
- Supabase adviser still reports leaked-password protection disabled on Free plan.
- **No end-to-end photo upload, create, or delete tests performed with real owner credentials**; owner iPhone acceptance remains necessary.

## How to use on iPhone
1. Open `https://jorsmart-staging.jorsmart.workers.dev/admin` and sign in.
2. Scroll to **Add new shoe**. Fill name, category, photo, optional price and verified EU sizes. Check Publish only if ready; tap **Add new product**.
3. New published shoes appear as a new-arrivals section below the original collection. WhatsApp enquiries use approved number.
4. To temporarily remove a product from the API/new-arrivals: select it, uncheck Publish, Save Changes.
5. To delete a staging record permanently: select it, tap **Delete selected product permanently**, type the exact product name, then confirm.
6. Never use delete as a workaround for uncertain prices or temporary size unavailability. Prefer Unpublish.

## Scope and release gate
Original preferred boutique visual design, original 22 products, production `jorsmart.com`, DNS, ChatGPT Sites, price/sizes, WhatsApp, CediConnect and checkout untouched. **Staging-only.** Live payments disabled. Integration with the original hardcoded product-gallery lifecycle requires separate work before declaring the existing-product deletion feature fully reflected visually.
