# JorSmart — Color variants and theme settings (staging, 2026-12-25)

## Deployed
1. Supabase migration `jorsmart_catalog_optional_style_color_variants` adds optional `style_group` (2–100 characters) and `color_name` (2–40 characters) to each existing product row. Existing rows stay NULL, so no original shoes are accidentally merged.
2. Admin `/admin`: when adding a product, enter a **Shoe style / group** and its **Color**. For every additional color of the same style, enter the identical style/group text, give its own color label and upload its own photo. Use the existing publish checkbox to decide whether that color is available to customers. The existing-product editor now allows correcting style/group and color. Blank prices and sizes remain supported.
3. Admin API validates new fields and persists them under the same staff-only RLS policies. The public `/api/catalog` now returns style and color for published products.
4. Isolated `/catalogue-lab/` dynamic catalogue groups published variants with the same staff-specified style/group (case-insensitive) into a single shoe card. The card lists the offered colors; the detail view has a **Preferred available color** dropdown. Choosing another color switches to that variant's photo, size options, price and direct WhatsApp enquiry. Bag items retain the selected variant ID, so the color remains in the order message.
5. Theme settings `/theme-settings.js` are present on `/admin`, `/original/`, and the lab (lab inherits original HTML). Options: **Dark** (default/accepted original), **Light**, **System** (follows OS preference). Choice is retained per browser in localStorage and updates automatically when System is selected and device appearance changes. Dark mode is the unchanged default. Light mode uses a CSS inversion technique for the original design while reversing images to preserve photo appearance; needs browser visual acceptance.
6. No changes to production, original ChatGPT Sites master, checkout, DNS, Supabase verified prices or sizes.

## How to add two colors of the same style
- First row: Product name `Classic Penny Loafer`; Style/group `Classic Penny Loafer`; Color `Black`; upload black-photo; mark Published.
- Second row: Product name `Classic Penny Loafer`; Style/group `Classic Penny Loafer`; Color `Brown`; upload brown-photo; mark Published.
- Both rows appear as **one card** in the dynamic lab with a Black/Brown dropdown. If Brown is unpublished, the buyer only sees Black. Each color can have separate sizes, image, price.
- Staff can fix older products' grouping using the existing editor; leave their price and sizes blank if unknown.

## Verification and limits
Cloudflare Worker deployment returned success, subsequent source/settings readback confirmed variant fields, group-renderer marker, color selector, theme route and scripts, preserved original app.js, original assets and three rate limits. Supabase SQL confirmed original 22 rows all published and ungrouped.
A JavaScript new-Function syntax check in the connector was blocked by the security sandbox (code generation disabled); **do not claim this syntax check passed**.
No new product was created or deleted: the authenticated add-two-colors transaction and UI grouping still need a real browser test. The approved original boutique retains its legacy static product catalog; dynamic groups appear only in the separate lab. Existing three-photo gallery parity and prices/sizes, checkout/payment/production remain intentionally deferred.

## Important UX safety
Theme selector adds a small bottom-left setting; default stays Dark. If the theme preview causes discomfort, return to Dark; do not change the underlying original boutique design or gallery.

## Links
- https://jorsmart-staging.jorsmart.workers.dev/admin
- https://jorsmart-staging.jorsmart.workers.dev/catalogue-lab/
- https://jorsmart-staging.jorsmart.workers.dev/original/
