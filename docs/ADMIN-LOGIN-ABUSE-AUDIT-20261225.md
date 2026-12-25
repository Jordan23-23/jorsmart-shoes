# JorSmart staging — admin login-abuse audit
Date: 2026-12-25

## Confirmed
- Owner tested login, logout, private-tab sign-in gating, storefront and bag on iPhone.
- Deployed Cloudflare Worker routes `POST /api/admin/login`, `POST /api/admin/recovery`, `POST /api/admin/recovery/verify`, `POST /api/admin/password`, `POST /api/admin/logout`, and staff-protected `GET/PATCH /api/admin/catalog` exist.
- Worker forwards login to Supabase Auth and checks `jorsmart_is_catalog_staff`. Recovery catches Supabase HTTP 429.
- Worker source does **not** show a dedicated attempt-counting, throttle, Turnstile, or login rate limiter implementation. Presence of Cloudflare account-level protections on workers.dev was **not verified**; do not claim they are absent.
- Supabase Auth has platform-side rate controls, but these were **not load tested**. Avoid multiple bad password attempts against owner account.
- Anonymous database role has zero INSERT, UPDATE, or DELETE table grants in the JorSmart public/private schemas.
- Supabase advisors still report `auth_leaked_password_protection` as disabled. Free-plan limits apply; do not enable any paid option or upgrade without approval.
- Latest development GitHub Actions run passed at `1047a46107d0609937840338a4d7f3cf129a69fc` at time of audit.

## Recommended implementation plan, not yet deployed
1. Add a real stateful rate limiter at the Cloudflare edge or a proven Supabase-compatible protective control before public launch; compare Free-plan availability and costs. Scope it to admin login and recovery actions, with gentle thresholds and predictable 429 responses.
2. Ensure responses do not reveal whether an email belongs to staff; avoid logging credentials, OTPs and bearer tokens. Keep any per-IP identifiers privacy-conscious with short retention.
3. Verify normal sign-in and password recovery still work after changes. Use a separate testing identity or controlled test conditions, not the owner's credentials.
4. Check session revocation requirements and how stale tokens are handled. Do not rely solely on removing the browser token to claim immediate JWT revocation.
5. Confirm the absence of unauthorized catalogue writes through RLS and staff checks after any security change.
6. Obtain owner sign-off before enabling public production checkout or moving traffic.

## Explicit scope limits
Approved WhatsApp number: **050 752 5267**. Keep the original UI, product prices, EU sizes, site preview, production `jorsmart.com`, DNS and payments unchanged.

## Status
**STAGING ONLY.** Authentication works on owner's iPhone, but failed-login abuse control, full token revocation, and end-to-end recovery remain open gates.
