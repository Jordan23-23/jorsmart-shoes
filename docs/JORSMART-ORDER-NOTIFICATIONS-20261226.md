# JorSmart — order notification and daily report (staging design)

## Current staging
- Test-only web enquiry form: bag items, region and fictional town; no contact information or payment.
- Staging Worker secret-gates intake; public RPC is security invoker, private definer validates a dedicated token hash. Global cap, idempotency key and private RLS tables; no public inbox access.
- Each enquiry creates exactly one email preview outbox record atomically. The outbox state is hard-constrained to preview_only, never a claim of delivery.
- Staff convert enquiries to isolated test orders; WhatsApp order entry uses the same Orders view. No real payment, delivery or customer notification occurs.
- Date-based aggregate reports use Africa/Accra and distinguish quotes, simulated paid amounts, supplier/courier costs and estimated net after the published provider fee.
- Gojo 7 PM private ChatGPT summary is scheduled, test-labelled until live data is approved and verified. No actual email is sent.

## Proposed owner email template (DRAFT; not sent)
Subject: JorSmart — new order enquiry {reference}
Body:
A new order enquiry has arrived.
Reference: {reference}
Items: {number of pairs}
Status: Awaiting stock and price confirmation
Open your private Storefront Studio: https://storefront-studio-jordan.williamsbanie.chatgpt.site
Review the product details, stock, delivery and quotation there. No customer contacts or supplier costs should appear in the email notification itself.
Staging previews are prominently labeled TEST and do not indicate a real sale.

Daily summary template (DRAFT; 19:00 Africa/Accra):
Subject: JorSmart — daily order summary {date}
Body: New website enquiries; total orders and outstanding stock checks; quotes; confirmed payments; courier dispatch outstanding; deliveries; sales, supplier costs, courier cost, actual fees, net profit. Report real amounts only from a verified live source after launch. Link to private Studio; no customer PII in email.

## Free-first email activation gate
- Use one verified owner email chosen/approved by Jordan.
- Cloudflare Free Email Sending supports verified account destinations without paid plan, but sender-domain onboarding and verification are required: https://developers.cloudflare.com/changelog/post/2026-11-24-email-sending-workers-free/ . Do not change DNS without explicit approval.
- Resend Free offers 100 transactional mails/day, up to 3,000/mo at published limit; onboarding sender can send only to Resend account owner. https://resend.com/features/email-api and https://resend.com/docs/guides/neon-integration . Provision a dedicated restricted sending-only key through a supported private channel; never extract the SMTP auth credential or embed keys in client code/GitHub. Do not enable paid overages.
- Verify recipient and sender, show draft for approval, send a single test to owner only after approval, confirm receipt; configure bounded idempotent retry and suppression. Avoid direct sends from unauthenticated public requests. Do not send customer emails, SMS or WhatsApp until explicitly approved and consent/eligibility established.
- Keep preview/test data distinct from actual requests. Before public purchase: verify legal/privately collected contact details, delivery quote, cancellation/returns notice, actual stock/pricing, secure order and payment processing, and get explicit production/DNS/live-payment approval.
