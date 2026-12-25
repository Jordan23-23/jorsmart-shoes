# JorSmart staging admin — logout, expiry and recovery audit
Date: 2026-12-25

## Scope / preservation
- Isolated Cloudflare Worker `jorsmart-staging`; Supabase staging project `llrqbsbajpltiggxnefa`.
- **Read-only examination** of deployed Worker source and GitHub CI; no user password or OTP used.
- Original site, production jorsmart.com, DNS, payments, approved WhatsApp `050 752 5267`, product prices and EU sizes left untouched.

## Findings
1. **Admin login:** POST `/api/admin/login` passes email/password to Supabase Auth, checks RPC `jorsmart_is_catalog_staff`, returns a short-lived JWT and reported expiry. User personally confirmed working sign-in on iPhone.
2. **Catalogue access:** GET/PATCH `/api/admin/catalog` requires a bearer token and live RPC staff membership check; Supabase catalogue also enforces RLS.
3. **Local logout:** Admin JavaScript clears in-memory `accessToken`, `setupAccess`, selected product content and password entry. POST `/api/admin/logout` forwards to Supabase `/auth/v1/logout?scope=local`.
4. **JWT revocation caveat:** As documented by Supabase, an existing JWT access token can remain valid until its `exp` even after session logout. Worker catalogue endpoint does not independently query `auth.sessions` / server-side revocation list. With a previously copied bearer token, immediate denial after logout is **NOT verified**. Recommend short JWT lifetimes, protected browser/session handling and a session validation or revocation strategy before sensitive launch requirements.
5. **Expiry behavior:** No verified full expiry/re-authentication browser test; access token appears stored in JavaScript memory only, without a refresh token persistence mechanism. Re-login after expiry should be tested using a safely expired session, not by requesting a password from the user.
6. **Recovery:** Current deployed Worker (not older documentation) uses `POST /api/admin/recovery` to send a Supabase recovery email and `POST /api/admin/recovery/verify` to verify a 6–10 digit code, followed by `POST /api/admin/password` with a staff-authorized bearer token and a required 12–128 character password. No actual recovery email triggered during review (avoids quotas). Failed/expired-code response and UI user experience require an owner-controlled test.
7. **Abuse controls:** The Worker limits some request body sizes, relies on Supabase Auth's rate limits, and handles some 429 conditions. No dedicated verified Cloudflare edge/IP brute-force throttle or per-account anti-enumeration test. A generic response for nonstaff recovery emails is present. Plan a controlled rate-limit review without disruptive credential attempts.
8. **Password security:** Supabase advisor reports leaked-password protection disabled. Project Free plan; password leak protection requires Pro+. **No paid upgrade authorized**. Encourage a strong unique password, optional MFA if supported and separate rate limiting.
9. **Release CI:** GitHub branch workflow was successful at commit `2bf860b99cbafddf8e9a94d5b281fb0d7fa0d980` at inspection.
10. **External verification:** The external web reader could not open workers.dev `/health` or `/original/`; no independent live HTTP assertion was made. User's iPhone use is separate evidence.

## Proposed controlled acceptance tests (owner-operated)
1. Sign into `/admin`, see product list, tap Sign out; confirm login view returns and admin list is hidden.
2. Reload `/admin` after signout; confirm a login prompt is shown. Never share the password or tokens.
3. In a private browsing window, visit `/admin` and confirm catalogue requires authentication.
4. After a natural token expiry, attempt reload and confirm it asks to sign in rather than exposing private data.
5. Only when needed, test recovery once via the in-app code flow; avoid multiple email retries.
6. Security engineers should separately test the previously issued-token-after-logout condition using an instrumented non-owner test account, without exposing the owner's bearer token.
7. Verify Cloudflare rate-limiting protections and database audit events before production.

## Launch classification
**STAGING ACCEPTANCE PARTIAL — PRODUCTION NOT AUTHORIZED.**
No user data, prices, sizes, WhatsApp number, checkout, production DNS, or live site changed during this audit.
