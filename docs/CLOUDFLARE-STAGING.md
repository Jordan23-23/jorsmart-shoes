# Cloudflare staging deployment gate

**Do not deploy to `jorsmart.com` or merge `main` as part of this setup.** The existing ChatGPT Sites deployment is separately managed. Its source and routing relationship to this GitHub repository have not been verified.

## Confirmed account state (2026-12-25)

- Cloudflare account connected: `Mjaytech58@gmail.com's Account`.
- No Workers scripts returned from the connected account.
- No Cloudflare-managed DNS zones returned.
- Account does **not** have a `workers.dev` subdomain yet. Cloudflare API reports that the owner must open **Workers & Pages** in the Cloudflare dashboard once to initialize it.
- Supabase organization currently has **two active projects**. No database slot has been freed; do not pause, delete, or modify either project without the owner's explicit authorization.

## Release stages

1. **Owner action**: Log into the connected Cloudflare account and open Workers & Pages. Confirm the account now has a workers.dev subdomain. Do not change DNS or connect a custom domain.
2. Create a new **staging-only** Cloudflare Worker named `jorsmart-staging`, ideally with Workers Static Assets hosting the repository's existing `index.html`, `styles.css`, `script.js`, and `images/` directory.
3. Disable public exposure or protect the staging deployment through Access before sharing customer/business information. Only sample/enquiry functionality may be used until security checks are complete.
4. Run mobile browser tests, asset checks, cart tests, content review, and the repository CI checks.
5. **Database gating**: Supabase Free project creation requires an available project slot. Owner must explicitly approve any pause or other action affecting existing projects. Do not copy the SQL blueprint into an unrelated database.
6. Connect a staging database with least-privilege service credentials and deploy API handlers only after a real server-side architecture review.
7. Do not move `jorsmart.com` or activate checkout without separate approval and payment-provider verification.

## Cloudflare deployment assumptions

This repository is plain static HTML/CSS/JavaScript rather than a packaged framework. Serve static assets from the repository root; include the `images` directory. Use only a staging worker script name and a `workers.dev` hostname. Keep environment secrets out of Git.

## Human verification needed

- Confirm shoe sizes are **EU**, as currently assumed by the branch.
- Confirm that product photos and brand representations may legally be used and accurately describe inventory.
- Confirm WhatsApp destination, delivery areas, return terms and business contact information.
- Confirm which Supabase project, if any, can be safely paused or else choose another backend.
