# JorSmart staging Cloudflare–Supabase integration
Updated: 2026-12-25

## Environment
- Cloudflare Worker: `jorsmart-staging` at `https://jorsmart-staging.jorsmart.workers.dev`.
- Supabase project: `llrqbsbajpltiggxnefa` (JorSmart Staging, eu-west-2).
- New public read-only catalogue table: `public.jorsmart_catalog`.
- Endpoint: `GET /api/catalog`. Returns `{items, count, source}`, limited to 100 published items.
- Worker environment bindings: `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (publishable key only, never service role).
- Source: Cloudflare Worker upload, existing storefront assets retained.
- Checkout is **not** connected. Payments and authenticated admin operations are **not** implemented.

## Database
- `backend/public-catalog.sql` creates a deliberately public projection with RLS and SELECT-only grants.
- `backend/catalog-image-path-fix.sql` corrects the initial regex constraint.
- `backend/staging-catalog-seed.sql` seeds 22 previously public website products with NULL prices, empty size arrays, and published=true.
- The private `jorsmart_private` schema is unchanged.
- No prices, availability or stock levels have been verified with suppliers.
- Anonymous role can read 22 published catalogue rows but cannot insert, update or delete them.

## Verification
- Cloudflare API confirms the script upload, public workers.dev route and two configured environment bindings.
- Cloudflare script inspection confirms /api/catalog, /health and original storefront assets are present.
- Supabase SQL confirms 22 published catalogue rows, RLS enabled, and denied anonymous writes.
- Supabase advisory scan reports zero warnings.
- **Independent public HTTPS endpoint validation is still outstanding** due DNS access limitations in the inspection environment.
- The storefront frontend continues using its original static PRODUCTS array. This API is a backend foundation, not a live frontend data-source switch.

## Future release gates
1. Verify `/api/catalog` externally over HTTPS and compare the returned 22 items to expected storefront content.
2. Implement authenticated staff management API with server-validated identity/permissions; never grant anonymous writes.
3. Create server-side product/variant synchronization and controlled publication workflow.
4. Confirm prices, sizes, inventory and supplier details.
5. Implement guarded order transitions, admin audit logging, and actual payment verification before enabling checkout.
6. Do not change the production `jorsmart.com` deployment without separate approval.
