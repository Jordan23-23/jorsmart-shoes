# JorSmart Staging — Staff catalogue administration

## Status
Deployed to `https://jorsmart-staging.jorsmart.workers.dev/admin`.
Project: `llrqbsbajpltiggxnefa` (JorSmart Staging, eu-west-2).
**Staging only.** Production, customer orders and real payments remain unchanged.

## Authentication
- Sign-in uses the email/password of an existing **Supabase Auth user** in the *JorSmart Staging* project, not the Supabase dashboard password.
- Passwords are transmitted by HTTPS from the staging browser to the Cloudflare Worker and onward to Supabase Auth.
- After authentication, the Worker calls authenticated `public.jorsmart_is_catalog_staff()` to verify explicit staff membership. Unapproved users receive 403.
- Access tokens are held in browser JavaScript memory, not localStorage, cookies or the git repository. Reloading the page requires signing in again.
- Every catalogue read/write is checked again by the Worker and by PostgreSQL RLS; the publishable API key alone grants no edit permissions.
- Staff accounts are currently **not enrolled**. Sign-in cannot work until an approved staff user exists.

## Activate first staff account safely
1. In the [JorSmart Staging Supabase dashboard](https://supabase.com/dashboard/project/llrqbsbajpltiggxnefa/auth/users), go to **Authentication → Users**.
2. Create or invite a user using a staff-controlled email address. Ensure email ownership is verified. **Never send credentials or passwords in chat.**
3. Once the verified user exists, authorize that specific account in the SQL Editor, using an exact email placeholder:
```sql
insert into jorsmart_private.catalog_staff_members (user_id)
select id from auth.users
where lower(email) = lower('REPLACE_WITH_VERIFIED_STAFF_EMAIL')
  and email_confirmed_at is not null
on conflict (user_id) do nothing;
```
4. Verify the statement selected exactly one account and the email is correct before relying on admin access.
5. Open the staging admin URL, sign in, and test a non-sensitive staged edit. Check the public read-only API afterwards.

To revoke a staff account, remove that user's row from `jorsmart_private.catalog_staff_members`. New requests immediately fail staff checks, regardless of existing Supabase Auth tokens.

## Database boundaries
- `jorsmart_private.catalog_staff_members` is private and RLS-protected; `anon` and `authenticated` have no direct access to it.
- `jorsmart_private.is_catalog_staff()` uses `auth.uid()` and a tightly scoped SECURITY DEFINER read-only membership check. The schema is **not** exposed by Supabase Data API.
- `public.jorsmart_is_catalog_staff()` is a SECURITY INVOKER wrapper callable only by authenticated users.
- Catalogue UPDATE grants are **column-scoped** to name, category, sizes_eu, price_pesewas and is_published. Product slug/image cannot be edited via this interface.
- UPDATE requires explicit staff membership through RLS `USING` and `WITH CHECK`.
- Anonymous read sees only published products and cannot write.
- No staff account can edit the private inventory or order tables through this API.

## Verification
- Cloudflare Worker upload succeeded and source contains admin page, admin JS, staff login, admin catalogue API, public catalogue API and original storefront.
- Supabase security/performance/health advisory scan: zero warnings.
- Database staff count at deployment: zero.
- An unauthorised authenticated UPDATE was tested inside a rolled-back transaction: 0 rows changed.
- **External browser access and genuine staff login/edit integration have not yet been independently tested.**
- Supabase Auth user must be created and approved by the owner before the first login.
- The original visible product grid still uses static JavaScript; editing the database catalogue changes the staging API, **not the existing storefront display**.

## Remaining gates
- End-to-end HTTPS requests, mobile admin layout and real authenticated editing tests.
- Supplier-confirmed sizes, prices and quantities.
- Inventory and order management endpoints, including staff RBAC, replay protection, audit events and payment verification.
- Explicit approval before any production deployment or real payment activation.
