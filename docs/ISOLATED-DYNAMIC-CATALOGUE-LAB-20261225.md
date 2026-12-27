# JorSmart isolated dynamic catalogue lab — deployed 2026-12-25

## Preview
https://jorsmart-staging.jorsmart.workers.dev/catalogue-lab/

This is **not** the accepted original staging boutique. The accepted original remains https://jorsmart-staging.jorsmart.workers.dev/original/ and is not changed.

## What was deployed
Added two Worker-only staging routes:
- GET /catalogue-lab/ (or /catalogue-lab/index.html): serves a preview using the preserved original storefront HTML and original JavaScript, with an additional lab-only client script. Clearly labels this as an isolated test, no live payments.
- GET /catalogue-lab.js: serves the preexisting staging dynamic collection renderer stored as NEW_ARRIVALS_JS. That renderer fetches published Supabase catalogue rows from /api/catalog, replaces Shop collection contents within the isolated preview, synchronizes cart items to current rows and refreshes when page becomes visible. It offers product details and WhatsApp enquiries at 050 752 5267.

The accepted /original/ storefront remains on its original app.js alone. No changes were made to 22 product records, DNS, production, WhatsApp, prices, sizes, payments, or original static assets.

## Read-back verification
Cloudflare returned successful deployment. Source/settings read-back confirmed both routes, lab HTML script injection, original /original/ having only app.js, original static assets binding, all three admin rate limiting bindings, Supabase bindings, checkout disabled. Supabase SQL confirmed 22 published rows.

## Testing still required
External direct HTTP smoke testing could not run because runtime DNS lookup for workers.dev failed. Owner iPhone must inspect:
1. Open isolated lab URL; scroll to Shop; ensure products appear.
2. Tap a product and test product details.
3. Test the bag and WhatsApp link (do not send a test customer message).
4. Test search/filter.
5. Check new records added through the staging admin appear after refresh; test unpublish/delete only on a clearly designated throwaway test product, never one of original 22.
6. The original recovered gallery includes three views. The dynamic lab's current product-card detail renders one database image, not a full three-view carousel; the three-view parity requirement is **NOT passed** and must be added before replacing the accepted original boutique.
7. The old original JavaScript and new renderer share parts of the Shop DOM. Verify interactions in actual iPhone Safari before promotion. If anything fails, return to /original/ — it has not been changed.

## Release gate
This step is an isolated experiment, **not live dynamic storefront acceptance**. Do not swap /original/ with lab until all gallery and interaction tests pass and owner explicitly approves. Production remains untouched.
