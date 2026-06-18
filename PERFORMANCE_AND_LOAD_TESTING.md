# Performance & Load Testing

## App type → performance testing, not load testing
This is a **static SPA**. There is no origin server to overload — every request is a
static file served from the host's CDN. Classic API load testing is **N/A**. "Scaling"
is the host/CDN's job; the app serves the same immutable files to everyone.

So the relevant work is **front-end performance**.

## Bundle
- Production build emits a single hashed JS chunk + a CSS file under `dist/assets/`.
- Last measured: JS ≈ **560 KB raw / ≈157 KB gzip**, CSS ≈ **19 KB / ≈5 KB gzip**.
- The JS includes the entire bundled product catalog (`products.json`, ~267 products).
  This is intentional for a no-backend brochure (no round-trips), and is small after gzip.
- Check current sizes anytime: `npm run build` (Vite prints per-file gzip sizes).

### Possible future optimizations (not required now)
- Code-split the product data or lazy-load below-the-fold sections if the catalog grows
  much larger. Tracked as a nice-to-have, not a blocker at this size.

## Images
- ~268 product images in `public/images/`, served as static assets with cache headers
  (`/images/*` → `max-age=86400`). Each is a ~600px JPEG (~10–25 KB).
- Cards use `loading="lazy"`, so off-screen images are not fetched until needed.

## How to measure
```bash
npm run build && npm run preview      # serve the production build
# then run Lighthouse (Chrome DevTools → Lighthouse) against the preview URL
```
Target Lighthouse scores for a brochure: Performance ≥ 90, Accessibility ≥ 95,
Best Practices ≥ 95, SEO ≥ 90.

## "Load" expectations
- Expected traffic for a local salon brochure is low (hundreds–low-thousands of
  visits/day). A static CDN host absorbs this trivially.
- There are **no form/API endpoints to rate-limit or stress** (see `SECURITY_AUDIT.md`
  Phase 8). Abuse protection is therefore N/A at the application layer; the CDN provides
  baseline DDoS protection.
