# JorSmart release and security gates

This repository is a **static WhatsApp enquiry storefront**, not the ChatGPT Sites deployment at jorsmart.com. Do not assume deploying this branch will update that domain.

## Changes in this branch
- Label the 40–46 size selections as **EU**, not UK. Confirm actual supplier sizing before commercial use.
- Limit each cart line to 99 units and ignore oversized saved-cart arrays.
- Display a clear message that cart checkout is only a WhatsApp enquiry; no payment has been processed.
- Warn customers never to share payment PINs or one-time passwords.

## Pre-release verification
- [ ] Confirm the supplier's sizes 40–46 are EU sizing; adapt chart if not.
- [ ] Confirm all 22 catalogue images, product names and authenticity claims with suppliers.
- [ ] Confirm WhatsApp number is controlled by the business.
- [ ] Test mobile and desktop navigation, size selection, product filtering, cart and WhatsApp enquiry.
- [ ] Test numbers 0, 1, 99 and 100 in cart quantity fields and corrupted localStorage.
- [ ] Audit third-party resources, Content Security Policy, permissions policy and hosting headers.
- [ ] Verify contact/return/delivery terms and privacy requirements before collecting customer information.
- [ ] Keep prices and real payment checkout disabled until server-side pricing, inventory reservations, hosted payment verification and refunds are implemented.
- [ ] Deploy to a staging URL first, inspect and secure with restricted access, then approve separately for production.

## Integration warning
The connected GitHub repository and the separately hosted ChatGPT Sites version 8 are **not confirmed to share code or deployment routing**. Preserve production until linkage is verified.
