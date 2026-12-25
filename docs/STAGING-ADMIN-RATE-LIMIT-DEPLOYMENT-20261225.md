# Staging admin rate limiting — deployed on 2026-12-25

## Scope
Cloudflare Worker `jorsmart-staging`, account `7f493bc15560bb75a0b9a63b79efa84e`, routes:
- `POST /api/admin/login`: **10 requests / 60 seconds** per client IP
- `POST /api/admin/recovery`: **4 requests / 60 seconds** per client IP
- `POST /api/admin/recovery/verify` and `POST /api/admin/password`: **12 requests / 60 seconds** per client IP, with separate counters per endpoint

Implemented with built-in Cloudflare Worker **rate limiting bindings**, not a paid database, new DNS rule, or custom in-memory counter. Counters are location-local and approximate; this is not a strict global lockout or account-based attempt budget. When exceeded, requests receive HTTP 429 with `Retry-After: 60`, generic error and no-store. If binding / trusted client IP is unavailable or rate-limit check errors, protected POST requests fail closed with HTTP 503. Normal store pages, catalogue reads, dashboard GET, and public enquiry flows are unaffected.

## Deployment verification
- Cloudflare Workers scripts PUT API confirmed successful upload.
- Subsequent GET confirmed guard `JORSMART_ADMIN_EDGE_RATELIMIT_V1` in deployed source.
- Subsequent Worker settings GET confirmed all **three rate limiting bindings** with correct thresholds plus previous original assets binding `ORIGINAL_ASSETS` and both Supabase publishable bindings retained.
- Current deployed source continues to contain `ORIGINAL_STOREFRONT_HTML`, staff-protected catalogue API, `checkoutEnabled:false`, and approved WhatsApp number `233507525267`. Outdated `233558102770` absent.
- Staging worker static assets explicitly preserved via `keep_assets:true`.
- No production domain, GitHub main, DNS, payments, price, EU size, WhatsApp, or original site changes were made.

## Outstanding verification
- Live HTTPS checks were **not** possible from available runtime due DNS lookup errors. Source and Cloudflare deployment/binding checks are not equivalent to end-to-end iPhone success.
- Do NOT flood real owner login with invalid credentials. Perform a single valid login on iPhone and verify original boutique / image assets load.
- In an isolated test with controlled test credentials and separately authorized synthetic traffic, confirm 429 behavior and `Retry-After` after threshold. Note per-PoP approximate limit can exceed configured threshold temporarily.
- Supabase advisor `auth_leaked_password_protection` remains unresolved on Free plan.
- Existing JWT revocation-after-logout is a separate security consideration.
- Prices and sizes remain unverified and expressly deferred.

## Rollback
Cloudflare Worker has earlier deployed version(s). If unexpected login failure occurs, inspect deployed bindings before rollback. Avoid direct production modifications.

## Status
**Deployed to staging, awaiting owner's single normal login test. Production remains untouched.**
