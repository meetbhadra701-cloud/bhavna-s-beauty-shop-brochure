# Disaster Recovery

## Objectives (static brochure)
| Metric | Target | Rationale |
|---|---|---|
| **RTO** (time to restore service) | ≤ 4 hours | A redeploy from source takes minutes; 4h covers DNS/host issues. |
| **RPO** (max data loss) | ~0 for app content | All content lives in version control; a redeploy reproduces the exact site. |

There is **no database and no user-generated server data**, so there is nothing to back
up beyond the source repository.

## What must survive
1. **The git repository** — the single source of truth (code, `data-src/*.csv`,
   `public/images/*`, `products.json`, header configs). Keep it on a hosted remote
   (e.g. GitHub) with at least one additional clone.
2. **`package-lock.json`** — guarantees a reproducible dependency tree. Committed.
3. **Domain registration + DNS** — keep registrar credentials safe; document the DNS
   records (the host provides the target).
4. **Hosting account** — Netlify/Vercel/Cloudflare project settings (mostly re-creatable;
   header files are in the repo, so headers redeploy automatically).

## Recovery runbook
1. **Host outage:** wait for the provider, or redeploy the repo to an alternate static
   host (Netlify ⇄ Vercel ⇄ Cloudflare Pages are interchangeable for this app).
   ```bash
   git clone <repo> && cd bhavana-beauty-store
   npm ci && npm run build      # produces dist/
   # deploy dist/ to the host (or connect the repo for auto-deploy)
   ```
2. **Repo loss:** restore from the hosted remote or any developer clone.
3. **DNS/domain issue:** re-point the domain's records to the host per the host's docs.
4. **Bad deploy:** roll back to the previous deploy in the host dashboard (instant), or
   `git revert` and redeploy.
5. **Environment variables:** none exist (see `SECRETS_MANAGEMENT.md`), so there is nothing
   to recover here. (If added later, store them in the host's encrypted settings and note
   them in a secure password manager.)

## Backups
- Source repo: hosted remote + periodic local clones.
- Product images live in the repo (`public/images/`), so they are backed up with the code.
- No database backups needed (no database).
