# JorSmart emergency fix — missing catalogue display
Date: 2026-12-25

## User report
Owner reported no products visible in original staging boutique after dynamic integration.

## Root cause
The deployed original boutique HTML included only `<script src="app.js"></script>`, while the dynamic catalogue UI had been separately deployed as `/new-arrivals.js`. Therefore the dynamic catalogue renderer never ran. A separate server-side original app.js rewrite can fall back to an empty product array if the Supabase catalogue fetch fails; without the dynamic renderer, users can see an empty grid.

During inspection the admin API also rejected all `DELETE` requests in its method allowlist even though the product deletion route existed.

## Fix
- Added `<script src="/new-arrivals.js" defer></script>` to the original boutique HTML immediately after the existing original app.js script, without changing original layout.
- Enabled `DELETE` in the existing admin API method allowlist. The staff-only authorization and exact-name confirmation remain in place.
- Preserved Cloudflare Worker static assets, all three rate limit bindings, Supabase bindings, original images, WhatsApp 050 752 5267, and checkout-disabled setting.

## Verification
- Cloudflare Worker upload returned success.
- Deployed source readback confirmed both script tags, dynamic JS route, delete allowlist, API catalogue route, and preserved original boutique assets.
- Supabase SQL confirmed **22 catalogue rows, all 22 published**, no product deletion or modification during repair.
- **Live iPhone display has not yet been retested after this fix**. Browser confirmation is required. External web runner cannot reach the workers.dev hostname from the available runtime.

## Owner smoke test
1. Open `https://jorsmart-staging.jorsmart.workers.dev/original/?catalogue-fix=1` in Safari and scroll to Shop.
2. Confirm the 22 published catalogue styles appear, with image, name and WhatsApp enquiry.
3. If still blank, report visible text under Shop so API failure and client JS exceptions can be distinguished.
4. Do not delete any of the 22 original products as a test.

Staging only; original ChatGPT Sites preview, production jorsmart.com, DNS and payments unchanged.
