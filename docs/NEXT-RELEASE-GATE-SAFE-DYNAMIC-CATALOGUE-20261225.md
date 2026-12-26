# JorSmart — Next release gate: safe dynamic catalogue

Date: 2026-12-25

## Current accepted state
- Restored original staging boutique /original/ uses its original /original/app.js and original Cloudflare static asset binding.
- The iPhone owner confirmed all taps, navigation, product details and bag are working again.
- The original gallery layout contains three thumbnail controls: main, angle preview and close-up. Owner elected not to change existing gallery at this time.
- 22 staging Supabase products exist and are published; prices are unverified and intentionally not modified.
- Admin add, draft/publish/unpublish, image upload, and delete endpoints exist on staging. No production changes.
- Existing legacy static showcase + static app.js may not display new/deleted catalogue rows; **automatic storefront syncing is paused**.

## Next engineering work — do not deploy to accepted storefront until verified
1. Capture a stable snapshot of the recovered original app.js and its product data format; preserve all event handlers and three-view image logic. Never replace the whole app.js with speculative string substitutions or overlay a second grid renderer that competes for the same DOM.
2. Establish a one-to-one catalogue-to-gallery mapping, with a fallback policy for original promotional hero/showroom assets. Explicitly distinguish stock-managed product cards from decorative showcases.
3. For existing products retain all supplied original gallery image slots; for new products with only one uploaded photo, show that photo and hide unavailable extra thumbnails rather than inventing three real photos.
4. Build an **isolated** test URL (not /original/) with a new catalogue adapter. It must source rows from staging Supabase, not hardcoded stock data; provide graceful error handling with no stale deleted items.
5. Verify empty catalogue, add, publish, unpublish, edit, delete, filters, search, detail dialog, three-photo gallery where assets exist, shopping bag, WhatsApp, zero checkout, and Safari back/forward.
6. Run a negative test that deliberately fails catalogue API and confirms deleted/unpublished products never reappear. Avoid mutation of the owner's 22 records: use clearly labeled temporary synthetic test records and delete those only with permission.
7. Only after owner approves the isolated preview may the live staging /original/ integration be considered. Production jorsmart.com remains out of scope.

## Safety / verification status
Reviewed live Worker source/settings: /original/ still has only original app.js and original asset binding. Admin and rate limits present. Supabase SQL still reports 22 published rows.
**This document is a gate and engineering plan; no new dynamic integration was deployed in this step.**

## Restrictions
Keep approved original boutique, three-view gallery controls, WhatsApp 050 752 5267, pricing/sizes unchanged, checkout disabled, DNS, production jorsmart.com, original ChatGPT Sites preview and all unrelated projects untouched. No plan upgrades or new paid services.
