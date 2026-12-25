# Original JorSmart source recovery — exact design preservation

Date: 2026-12-25

## Authoritative original
- Original ChatGPT Sites preview: https://jorstride-preview.williamsbanie.chatgpt.site
- Production JorSmart: https://jorsmart.com
- Existing source deployment relationship to this GitHub repository: **unverified**.
- **Neither original preview nor production is to be changed by this branch.**

## Evidence recovered
The user's Library contains the captured text of **JorSmart — Interactive Footwear Boutique**, and original UI screenshots **IMG_1019.jpg** (Welcome to JorSmart virtual showroom) and **IMG_1020.jpg** (catalogue view). This evidence confirms these aspects of the original experience:

- JorSmart dark boutique visual identity; editorial main hero `Every step makes a statement.`
- Shop / Showroom / How to order navigation and bag count.
- Distinct immersive virtual boutique entrance with `Welcome to JorSmart` and `Enter the boutique`.
- Category filtering, product search, 16-style original collection, product gallery/multiple views and EU size selector.
- WhatsApp order enquiries, private order preview, owner dashboard, sample order tracking and explicit no-real-payments status.
- Original preview includes routes like `/admin`, `/track` and image paths `/products/*.jpg`.
- Text capture says only 1 product price was displayed as confirmed, and the others were pending.
- Different WhatsApp contact numbers appear across the original ChatGPT Sites preview and the separate GitHub staging storefront; do not assume equivalence.

The Library file **jorsmart-implementation-package.zip** was inspected. Its README explicitly calls it a standalone storefront scaffold *not the live website*, with empty product data. **It is not a source export of the preferred original site.**

## Not yet available
- Source HTML/CSS/JS or framework project for the original ChatGPT Sites deployment.
- Original asset manifest and originals for all product imagery, hero visuals, interactive room assets.
- Original application routing/components, virtual showroom transitions, gallery implementation, persistent bag and owner dashboard code.
- Original project edit/deployment connector. There is no connected tool granting source read access to the ChatGPT Sites deployment.
- A live independent browser capture or successful page-source fetch for the original preview.

## Required source handoff
Obtain a source export or source files for the **existing ChatGPT Sites project** from its authorized editor/developer. At minimum, obtain:
1. Full HTML/CSS/JS or framework files and package/lock files.
2. Original image assets (including hero, 16 catalogue products, showroom visuals) and their paths.
3. Full routing and interaction code for /, /admin, /track and gallery/showroom/cart.
4. Configuration and environment-variable **names only**. Never upload secrets, access tokens or passwords.

If source export is not supported, provide a ZIP of the source files from the original project or a confirmed GitHub repository *specifically connected to this original preview*. Screenshots and the captured text are insufficient for exact functional reproduction.

## Integration plan once source is available
1. Compare original source to the deployed preview in a real browser, including a small iPhone viewport.
2. Copy it to a new isolated staging branch/deployment rather than overwriting either existing URL.
3. Map the original 16-product catalogue and media to approved staging Supabase product records; do **not** automatically replace the existing 22 staging products.
4. Preserve original visual semantics and showroom interactions unchanged while replacing data access behind adapters.
5. Reuse Supabase project `llrqbsbajpltiggxnefa`; preserve RLS and staff-only writes.
6. Keep admin login isolated until invitation/recovery URL configuration and role checks pass.
7. Confirm official WhatsApp number, supplier-approved pricing, delivery and stock before making customer-facing claims.
8. Browser-test original vs new staging, then seek explicit user approval for any production cutover.

## Current staging context
Existing separate staging worker: `jorsmart-staging`. Already has a look-alike boutique recreation and Supabase API. This is **not** a verified exact copy of original.
No real payments, checkout or production changes are authorized.
