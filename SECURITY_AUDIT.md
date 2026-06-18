# Security Audit — Bhavana Beauty store

_Last reviewed: 2026-06-18_

## App type
**Static, client-side brochure (SPA).** React + TypeScript + Vite, served as static
files. There is **no backend, no database, no authentication, no API routes, no
server actions, no payment processing, and no env-var-driven secrets.** "Ordering"
is a mock flow that opens the user's own mail/phone app via `mailto:` / `tel:` links.

## Current architecture
```
Browser ──GET──> Static host (Netlify/Vercel/Cloudflare Pages)
                   ├── index.html  (CSP meta, fonts preconnect)
                   ├── /assets/*   (hashed JS/CSS bundle)
                   └── /images/*    (product photos, content-addressed by slug)

External: Google Fonts (fonts.googleapis.com / fonts.gstatic.com) — CSS + font files only.
Build-time only: scripts/build-data.mjs reads data-src/*.csv → src/data/products.json
```
Product data is **baked into the bundle at build time**. At runtime the app makes
**no network requests** other than loading its own assets and Google Fonts.

## Data flow
1. Static assets load from the host (HTTPS).
2. The catalog renders from the bundled `products.json`.
3. User input = search text + filter toggles → used only to filter an in-memory array.
4. Cart state lives in `localStorage` (`bbs-cart-v1`), validated on read.
5. Checkout builds a `mailto:`/`tel:` link from our own constants + cart data. No data
   is transmitted to any server we control.

## Attack surface (and why it's small)
| Vector | Present? | Notes |
|---|---|---|
| Server endpoints / APIs | No | Nothing to attack server-side. |
| Auth / sessions / tokens | No | No login. |
| Database | No | No query layer; no SQL/NoSQL injection surface. |
| `dangerouslySetInnerHTML` / `innerHTML` / `eval` | No | Verified by grep; all dynamic text is React-escaped. |
| User input | Yes (search, filters, qty) | Client-only; never interpreted as HTML/URL/code. |
| Outbound URLs | `mailto:`/`tel:` | Built via sanitized helpers (`src/lib/safe.ts`). |
| Third-party scripts | No | No analytics/tag managers. Only Google Fonts CSS. |
| localStorage | Yes (cart) | Validated + clamped on hydrate (tamper-resistant). |
| Image sources | Local `/images/*` | Passed through `safeImageSrc()` allow-list. |

## PII inventory
| Data | Collected? | Where | Notes |
|---|---|---|---|
| Name / email / phone / address | **No** | — | The app never has a field that collects these. |
| Order contents | Transient | User's own mail/phone draft | We don't store or receive it unless the user chooses to send it to us. |
| Cart contents | Yes, local only | `localStorage` on the user's device | Product + size + qty. No personal data. Never leaves the device. |
| Cookies / analytics IDs | **No** | — | No cookies set; no analytics. |
| IP address | Only host access logs | Hosting provider | Standard web-server logs, outside app control. |

See `PRIVACY_AND_DATA_RETENTION.md` and `COMPLIANCE_NOTES.md`.

## Risk table
| # | Risk | Severity | Status |
|---|---|---|---|
| 1 | XSS via product/search text | Low | **Mitigated** — React escaping + render test + no raw-HTML sinks. |
| 2 | `javascript:`/`data:` in a future URL/image field | Low | **Mitigated** — `safeImageSrc` / `sanitizePhoneHref` / `buildMailtoHref` + tests. |
| 3 | localStorage tampering → broken UI / NaN prices | Low | **Mitigated** — `sanitizeLines()` validates & clamps. |
| 4 | Clickjacking | Low | **Mitigated** — `X-Frame-Options: DENY` + CSP `frame-ancestors 'none'` (host headers). |
| 5 | Missing security headers | Medium | **Mitigated** — CSP meta + `public/_headers` + `vercel.json`. |
| 6 | MITM / protocol downgrade | Medium | **Production task** — HSTS header shipped; TLS provided by host. |
| 7 | Render crash → blank page | Low | **Mitigated** — `ErrorBoundary` fallback with contact info. |
| 8 | Asset/CDN/font failure | Low | **Mitigated** — image fallback placeholder; fonts degrade to system fonts. |
| 9 | Vulnerable dependency | Low | **Monitored** — `npm audit` clean; CI runs `npm audit --audit-level=high`. |

## Applicable vs N/A security areas
**Applicable & implemented:** input handling/output encoding, safe URL building,
localStorage integrity, security headers/CSP, error handling & graceful degradation,
dependency auditing, accessibility, secrets hygiene (none committed), CI gating.

**N/A (with reason):**
- **Authentication / Authorization / Sessions / CSRF** — no private resources or
  mutations; nothing to protect. See `PHASE` notes below.
- **Rate limiting / bot abuse on endpoints** — no server endpoints or form POSTs.
- **Multi-tenancy / data isolation** — single public catalog; no tenants/users.
- **Audit/tamper-evident logging** — no backend actions to log. See `AUDIT_LOGGING.md`.
- **SQL/NoSQL/command/template injection** — no database, no server, no template engine
  evaluating user input.
- **Retry/idempotency/concurrency/race conditions** — no mutations or writes to any server.

## Fixes completed (this pass)
- Centralized + sanitized all outbound URL building (`src/lib/safe.ts`).
- Extracted + length-capped catalog search (`src/lib/catalog.ts`, `MAX_QUERY_LENGTH`).
- localStorage cart hardening: shape validation + qty/line clamps (`src/lib/cart-context.tsx`).
- `ErrorBoundary` + image fallback component (`ProductImage`) for graceful degradation.
- Security headers via CSP `<meta>` + `public/_headers` + `vercel.json`.
- `.gitignore` hardened for `.env*`; `.env.example` documents the no-secrets stance.
- Tests: pricing, filtering, safe-URL payloads, cart integrity, XSS render test (34 total).
- CI workflow with lint, typecheck, coverage thresholds, build, `npm audit`.

## Remaining production-only tasks
See `DEPLOYMENT_SECURITY.md`. In short: enable HTTPS + HSTS at the host, confirm the
host actually applies `public/_headers` / `vercel.json`, and (optionally) submit the
domain to the HSTS preload list.
