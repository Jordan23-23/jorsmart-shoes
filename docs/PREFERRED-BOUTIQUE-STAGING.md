# JorSmart preferred boutique storefront — staging design restoration

Date: 2026-12-25

## Design reference
User-selected original JorSmart ChatGPT Sites experience:
- https://jorsmart.com (production — NOT CHANGED)
- https://jorstride-preview.williamsbanie.chatgpt.site (original preview — NOT CHANGED)
- User Library content: "JorSmart — Interactive Footwear Boutique", screenshots IMG_1019.jpg and IMG_1020.jpg.

Reference design characteristics:
- Dark chocolate/charcoal boutique palette with warm gold accents.
- Large typography: "Every step makes a statement."
- Editorial "In the spotlight" product section.
- "Welcome to JorSmart" virtual boutique entry.
- Searchable footwear collection, filters, bag and WhatsApp enquiry.

## What was deployed
- Three new source files: boutique/index.html, boutique/boutique.css, boutique/boutique.js.
- Cloudflare staging Worker maps / and /index.html to boutique HTML; /boutique.css and /boutique.js to assets.
- Supabase staging /api/catalog supplies 22 published products from public.jorsmart_catalog.
- Server-side and RLS protections remain on the existing catalog-admin API and private database schema.
- Original staging admin remains available at /admin.
- No payment or checkout enabled; product images continue to use the 22 existing staging GitHub images.
- Recreated from original site reference, not a byte-identical copy. Original proprietary site source and complete original image collection were not available through the connected tools.
- Current staging WhatsApp enquiry contact is preserved from the existing GitHub staging storefront; the original preview showed a different contact, which must be reconciled before production.

## Verification and limitations
- Cloudflare API confirmed Worker upload and workers.dev route enabled.
- Worker source inspection confirmed new homepage, boutique routes, original admin routes, original catalogue API and images.
- Supabase checked 22 published items.
- GitHub Actions release checks passed at the latest branch commit.
- **No external rendered-browser / iPhone viewport test performed in this environment.**
- The showroom entrance is a CSS illustration; the immersive 3D/video or interactive walkthrough from the original design is not replicated.
- The original site's 16-product inventory is not migrated; staging retains the 22-product database to avoid overwriting approved staging data.

## Release gates
Compare on an iPhone to original, test links, image cropping, gallery/cart, mobile layout, catalogue API, and verify business contact. Obtain user approval before any production change.
