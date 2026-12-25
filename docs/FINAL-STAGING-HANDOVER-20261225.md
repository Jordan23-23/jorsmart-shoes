# JorSmart staging — final security and handover report
Date: 2026-12-25
Scope: development/staging Worker `jorsmart-staging` and staging Supabase project `llrqbsbajpltiggxnefa`.

## Acceptance completed
- Owner verified original JorStride boutique look matches on iPhone.
- Owner verified original storefront navigation, product bag and WhatsApp enquiry work.
- Owner verified staging admin login and catalogue (22 rows).
- Owner verified logout returns to sign-in, private Safari tab requires login, and admin sign-in still works after new edge rate limiting and new client session-expiry safeguard.
- Approved WhatsApp **050 752 5267** (`233507525267`) must remain unchanged.

## Platform checks completed
- Cloudflare Worker deployment source includes original recovered storefront assets, `checkoutEnabled:false`, protected catalogue API, email-code password-recovery routes, and existing approved WhatsApp number.
- Cloudflare bound rate limits: login 10/minute/IP, recovery email 4/minute/IP, verify and password setup 12/minute/IP per endpoint, using 3 distinct rate limiter namespaces. Approximate per PoP; not a global guarantee.
- Cloudflare admin UI has a session timer using Supabase `expires_in`, clears local token and product editor on expiry and on 401/403 catalogue access. No refresh-token persistence established.
- Supabase auth verified account exists; 1 staff allowlist member.
- Supabase RLS policy for catalogue has staff-scoped UPDATE (USING and WITH CHECK). Anonymous users may read published catalogue but cannot edit it.
- GitHub Actions checks passed through commit `db833f17a354bb45a38c97f5198a210dbf2492b4` before this report.
- Current password recovery code path: `POST /api/admin/recovery` sends email to authorized address; `POST /api/admin/recovery/verify` confirms OTP via Supabase and staff RPC; `POST /api/admin/password` validates length 12–128 and staff RPC before Supabase password update. No OTP or password was used or transmitted by assistant during review.

## Deliberately deferred, **not tested to completion**
- Recovery email delivery and correct OTP expiry/reuse behavior, as the owner's login works and there have been email rate quotas. No test email was requested.
- Absolute expiry/logout revocation of already issued JWTs; client-side hiding and Supabase local signout do not independently guarantee immediate access-token revocation.
- Real-browser server-side negative tests and 429 threshold tests with synthetic accounts, which require an isolated test setup.
- External HTTP verification was blocked in this environment by DNS resolution failure (not necessarily a site fault); owner iPhone acceptance remains the relevant observation.
- Supabase security adviser still reports **leaked-password protection disabled**; project is Free. No paid upgrade is permitted without consent.
- All 22 catalogue records currently `is_published=true`, but all 22 have unverified/null prices and empty sizes. The owner explicitly deferred price/size changes. Do NOT interpret published status as live-order readiness. Seven unmatched original product styles remain reference-only.
- Confirm exact final launch inventory/stock, delivery and payment policy prior to any real transactions.

## Release decision
**STAGING FUNCTIONAL ACCEPTANCE: PASSED** (per owner iPhone tests + configuration inspection).
**SECURITY HARDENING: PARTIAL / OPEN ITEMS ABOVE**.
**PRODUCTION LAUNCH: NOT AUTHORIZED / NOT READY**.

## Strict change freeze
Maintain original preferred UI, correct WhatsApp `050 752 5267`, catalogue prices and sizes (unchanged), all customer storefront behavior. Do not modify `jorsmart.com`, DNS, original ChatGPT Sites preview, CediConnect, payment processing or any unrelated project. Never enable live payments without explicit authorization. No cost-bearing upgrades.
