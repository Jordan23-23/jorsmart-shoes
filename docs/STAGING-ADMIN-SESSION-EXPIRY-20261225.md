# Staging administrator session expiry safeguard
Date: 2026-12-25

## Implemented
On Cloudflare Worker `jorsmart-staging`, updated ONLY the embedded staging admin JavaScript:
- After successful login, use Supabase-provided `expires_in` to schedule automatic closure of the browser's admin session shortly before token expiry.
- Session closure clears the in-memory access token and product editor, removes selected catalogue content, and returns to sign-in with an expiry message.
- Existing signout clears the scheduled timer.
- If the catalogue API returns 401/403 on a signed-in request, the UI closes the session and prompts sign-in.

## Read-only post-deployment checks
- Worker upload returned success.
- Worker source GET confirmed `JORSMART_ADMIN_SESSION_EXPIRY_V1`, the expiry scheduling call, and 401/403 handling.
- Cloudflare Worker settings GET confirmed all three existing rate-limit bindings, the `ORIGINAL_ASSETS` binding, and both Supabase public connection bindings preserved.
- Source retains approved WhatsApp `233507525267`, original recovered boutique, and `checkoutEnabled:false`.

## Limitations
- UI expiry check is not a replacement for Supabase JWT validation or server-side session revocation.
- Actual timeout behavior needs an owner iPhone check at natural expiry; this has not been demonstrated yet.
- Password-recovery code flow remains untested end-to-end; do not send unnecessary recovery emails or use the owner's password/OTP in chat.
- Cloudflare rate limits are approximate and per location.
- The leaked-password protection advisor warning on Supabase Free remains unresolved. No plan upgrade authorized.
- No real payments; no verified prices/sizes. Production not launch-ready.

## Strict changeset
No DNS, production, original ChatGPT Sites, CediConnect, WhatsApp, price, size or checkout edits. This change is limited to staging admin session UI and existing backend deployment.
