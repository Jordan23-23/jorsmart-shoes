# JorSmart — One product with multiple available colors
Date: 2026-12-25
Scope: staging only.

## Owner requirement
One shoe design must appear as ONE product, regardless of whether it has 2 or 7 available colors. Do not require one product upload or a separate photo for every color. Customers select their preferred color.

## Shipped
- New Supabase column `public.jorsmart_catalog.available_colors text[] NOT NULL DEFAULT '{}'` with up to 20 colors.
- Admin Add New Shoe now accepts a comma-separated list in **Available colors**: e.g. Black, Brown, Cream, White; one JPG/PNG/WebP photo per shoe design. Original extra `style_group` and `color_name` are labeled optional legacy fields.
- Admin existing-product editor supports editing the available-colors list. Input validates unique names (case insensitive), length 2–40, up to 20.
- Staff-gated POST and PATCH validate/persist available_colors. Public GET includes it.
- Dynamic lab and connected-boutique preview render one existing product card with an available-colors list and detail dropdown, and include preferred color in order bag/WhatsApp enquiry.
- Existing legacy grouping of separate color rows remains compatible if staff explicitly assigns a shared style_group.
- Original accepted `/original/` stays unchanged; its original `app.js` and theme.js only. Checkout disabled. Admin and standalone previews unchanged beyond the color UI.

## Existing duplicate products
The current 22 rows have no available_colors assigned and no style_group assigned. **No rows were merged or deleted**. To turn existing duplicate-colored shoes into a single record: pick one representative main product, edit its available color list, verify availability, and unpublish any redundant duplicate product rows. Do not delete photos or records automatically. Owner must identify the matching shoes, since guessing which records represent one design risks corrupting the catalog.

## Audit
Worker PUT succeeded; GET source/settings confirmed new fields, API validation and selection, original scripts, 3 rate limits and ORIGINAL_ASSETS binding; Supabase read-only query returned 22 products/22 published, zero assigned colors/groups. An authenticated add-product transaction and buyer device interaction are not yet tested in this turn.

## URLs
- Admin: https://jorsmart-staging.jorsmart.workers.dev/admin
- Connected boutique preview: https://jorsmart-staging.jorsmart.workers.dev/boutique-connected-preview/
- Original approved boutique: https://jorsmart-staging.jorsmart.workers.dev/original/
