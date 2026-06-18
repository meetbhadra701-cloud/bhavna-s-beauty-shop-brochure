# Caching Strategy

The app is static; caching is by HTTP headers at the host/CDN. Config lives in
`public/_headers` (Netlify/Cloudflare) and `vercel.json` (Vercel).

| Asset class | Path | Cache policy | Rationale |
|---|---|---|---|
| Hashed build assets (JS/CSS) | `/assets/*` | `public, max-age=31536000, immutable` | Vite fingerprints filenames; a new build = new filename, so they can be cached forever safely. |
| Product images | `/images/*` | `public, max-age=86400, must-revalidate` | Content-addressed by product slug; updates are infrequent. One-day cache balances freshness and speed. |
| `index.html` | `/` | Host default (short/no cache, revalidated) | Must always point at the latest hashed assets, so it should not be cached long. Confirm the host serves `index.html` with `Cache-Control: no-cache` or a short max-age. |

## Invalidation
- **Product/price changes** flow through `npm run data` → new `products.json` → new
  build → new hashed `/assets/*` filenames. Because `index.html` is not long-cached, a
  redeploy makes every client pick up the new bundle on next load. No manual cache purge needed.
- If `index.html` is ever cached aggressively by a proxy, purge it on deploy.

## Sensitive-data caching
- **N/A** — there is no authenticated or user-specific content. Nothing private is served,
  so there is no risk of caching sensitive responses in shared caches. The cart lives only
  in the user's `localStorage` and is never sent over the network.
