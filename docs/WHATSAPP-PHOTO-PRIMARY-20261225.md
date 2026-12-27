# JorSmart — WhatsApp photo + order via primary button (staging)
Date: 2026-12-25

## User request
Make the "Share photo + order" functionality accessible directly from the main "Order on WhatsApp" tap, so the JorSmart proprietor receives the shoe photo with the enquiry rather than only a text description.

## Change deployed
On the **approved staging original boutique** `/original/`:
- Added a small unobtrusive second script `/whatsapp-photo-order.js`, loaded after the unchanged original `app.js`.
- Script `JORSMART_WHATSAPP_PHOTO_PRIMARY_V1` intercepts the main product WhatsApp button (`detailWa`) when a native file-sharing API is present and triggers the **existing** `detailShare` button, which already knows the selected product image, chosen EU size and order text.
- Likewise, the shopping bag WhatsApp button (`cartWa`) triggers its **existing** `bagShare` button where supported.
- For browsers without `navigator.share` and `navigator.canShare`, original WhatsApp hyperlink behavior remains unchanged.
- Updated short helper text to explain: when the share sheet opens, the customer chooses WhatsApp and the JorSmart contact; unsupported devices send the prepared text and image URL. The browser cannot silently choose the recipient or send the actual photo through `wa.me`; the customer must confirm the recipient.
- Original manual Share photo + order buttons remain in place as an alternative. No payment/order submission added.
- Did **not** edit original app.js, gallery, assets, admin, Supabase products, production site or DNS.

## Verification
Cloudflare deployed the Worker successfully and source/settings GET confirmed:
- Original HTML includes original app.js + the new small photo-share delegate script, with all four expected DOM IDs.
- Existing staff features and isolated dynamic catalogue lab remain present.
- Preserved `ORIGINAL_ASSETS`, all three login/recovery rate limiter bindings, Supabase public bindings, approved WhatsApp 050 752 5267, original UI and `checkoutEnabled:false`.
- The live iPhone native share-sheet behavior is not testable via Cloudflare source readback. The user should open one product and tap the primary WhatsApp action. On iPhone they should choose WhatsApp in the share sheet and the JorSmart recipient, then verify the draft shows the actual attached photo. They should not send a live test message unless they intend to.

## Known limitations
- Native Web Share requires the browser to support files; check in Safari.
- WhatsApp `wa.me` alone supports pre-filled text, not attaching media automatically. Any attachment still needs a native share-sheet confirmation.
- This change affects the original accepted boutique's existing WhatsApp actions. The separate dynamic catalogue lab has its own enquiry UI and is not promoted to the accepted original site.
- Staging only; price/size inventory verification and payment integrations remain deferred.
