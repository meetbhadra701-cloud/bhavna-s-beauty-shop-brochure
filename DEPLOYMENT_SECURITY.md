# Deployment Security (HTTPS, TLS, Headers)

This app is static; transport security and header delivery are the **hosting
provider's** responsibility. This document is the deployment contract.

## TLS / HTTPS
- Deploy to a static host that provides automatic HTTPS with auto-renewing
  certificates: **Netlify, Vercel, or Cloudflare Pages** all do this by default.
- **Certificate rotation is handled by the host** (Let's Encrypt auto-renewal). This
  project does not and should not manage certificates locally.
- No hardcoded `http://` production URLs exist in the app (only the unused Vite/React
  scaffold SVGs reference `http://www.w3.org` XML namespaces, which are not network calls).

## Required production headers
Header config is committed in two host-specific files (kept in sync):
- `public/_headers` — Netlify / Cloudflare Pages
- `vercel.json` — Vercel

They set:
| Header | Value (summary) |
|---|---|
| `Content-Security-Policy` | `default-src 'self'` + Google Fonts allowances + `frame-ancestors 'none'` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | camera/mic/geolocation/browsing-topics disabled |
| `Cross-Origin-Opener-Policy` | `same-origin` |

A baseline CSP also ships as a `<meta>` tag in `index.html` (defense-in-depth; a meta
tag cannot set HSTS/`X-Frame-Options`/`frame-ancestors`, hence the host files).

## Production checklist
- [ ] Host serves over HTTPS with a valid auto-renewing certificate.
- [ ] HTTP → HTTPS redirect enabled (default on Netlify/Vercel/Cloudflare).
- [ ] Confirm headers are live: `curl -I https://YOUR_DOMAIN` shows the table above.
- [ ] Verify CSP doesn't block anything in the browser console (fonts, images, styles).
- [ ] (Optional) Submit the domain to the HSTS preload list once stable.
- [ ] SPA fallback: configure the host to serve `index.html` for unknown routes
      (this app is single-page; deep links should not 404).

## Notes
- If a CSP violation appears after deploy, check the browser console and widen the
  specific directive in **both** `public/_headers` and `vercel.json` and the `<meta>`.
- Do not relax `script-src` to `'unsafe-inline'`/`'unsafe-eval'` — the build needs neither.
