# JorSmart staging — administrator and launch gate audit

Date: 2026-12-25. Scope: Supabase project `llrqbsbajpltiggxnefa`, Cloudflare staging Worker, GitHub development branch. This is **not** a production approval.

## User acceptance
- User confirmed on iPhone that `/original/` matches the original website design.
- User confirmed successful staging administrator sign-in and visible catalogue.
- Do not copy or request password; account credentials remain with owner.

## Database checks (live Supabase read-only queries)
- One confirmed admin Auth user matching `<verified owner contact>`, with a password configured and one staff allowance.
- `public.jorsmart_catalog`: row-level security enabled; 3 policies (anonymous SELECT only for published records; authenticated SELECT published/staff; authenticated UPDATE requires staff membership in both USING and WITH CHECK).
- Anonymous has zero INSERT, UPDATE, or DELETE table grants in public or jorsmart_private schemas.
- Authenticated UPDATE column privileges are limited to name, category, price_pesewas, sizes_eu, is_published.
- 22 catalogue rows; 22 currently published; **22 prices unverified (NULL)**; **22 sizes lists empty**. The status `is_published=true` does **not** certify the product is sale-ready.
- No private-schema RLS policies were returned (access is restricted by schema/role privileges); validate grants further before adding new private API routes.
- Supabase advisors: one security warning `auth_leaked_password_protection`; JorSmart organization plan confirmed `free`. Supabase documents that leaked-password protection is Pro+ only. **No upgrade authorized.** Mitigate with a unique strong password, limited staff allowlist, appropriate throttling and MFA if supported, and keep warning acknowledged until a supported solution is chosen.

## Worker and CI checks
- Cloudflare Worker source includes isolated original storefront, `/api/admin/login`, `/api/admin/recovery`, `/api/admin/recovery/exchange`, `/api/admin/catalog`, and documented PKCE recovery flow.
- Original route under `/original/` was approved visually by user.
- Latest GitHub Actions run on 2026-12-25 for branch SHA `ab727e977ef12fbdb320dd7663289570b3b059bf`: completed successfully.
- No new live checkout or payments authorized.
- Signed-in admin login was verified by owner on iPhone, not independently reproduced with user credentials in tools.

## Launch blockers / owner approvals
1. Confirm **all 22 product prices** and **all 22 EU size selections**, and any stock availability with the actual supplier. Do not fabricate amounts or sizes.
2. Reconcile original preview's WhatsApp contact with staging: make sure all enquiry links reach the correct business number.
3. Decide how to handle 7 original product references not represented by the 22 Supabase rows. No new rows created automatically.
4. Independently validate the complete original storefront routes, asset-loading and mobile interaction flows, not only code presence.
5. Have the owner test editing a **non-price** field on one staging product and reverting it, then confirm front-end reflection. Avoid actual price/stock edits until verified.
6. Verify admin recovery/expiry/revocation and brute-force safeguards with a controlled test; avoid mail quota exhaustion.
7. Resolve or explicitly accept password-protection warning given Free plan restrictions; consider MFA, stronger passwords, rate limiting. No paid plan upgrade without explicit cost approval.
8. Preserve production `jorsmart.com`, its DNS, original ChatGPT Sites preview, and all unrelated projects. Payments remain disabled until a separate explicit release authorization.

## Result
**PASS (with evidence):** initial admin sign-in, user visual acceptance, staff RLS/grants design, GitHub CI.
**OPEN:** catalogue business readiness, original seven references, contact mismatch, recovery and abuse testing, full independent end-to-end tests.
**Launch status: NOT APPROVED.**
