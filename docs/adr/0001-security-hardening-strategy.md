# ADR 0001 — Security Hardening Strategy

- Status: Accepted
- Date: 2026-06-18

## Context
"Bhavana Beauty store" is a static, client-side React/Vite brochure with no backend,
auth, database, or env-driven secrets. A security review was requested. We needed a
strategy proportionate to the actual attack surface, without inventing fake enterprise
features (auth, RBAC, audit logs, rate limiters) that don't apply.

## Decision
Harden the **real** surface of a static SPA and explicitly mark inapplicable controls
N/A with reasons:
1. **Output encoding & input handling** — rely on React's default escaping; forbid raw
   HTML sinks; route all user input (search, filters) through pure functions and cap
   length (`MAX_QUERY_LENGTH`).
2. **Safe URL construction** — centralize `mailto:`/`tel:`/image URL building in
   `src/lib/safe.ts` with allow-lists; unit-test against injection payloads.
3. **localStorage integrity** — validate & clamp the persisted cart on read
   (`sanitizeLines`) so tampering can't crash the app or corrupt prices.
4. **Security headers** — ship CSP via `<meta>` (defense-in-depth) plus host header files
   (`public/_headers`, `vercel.json`) for HSTS, `X-Frame-Options`, `frame-ancestors`, etc.
5. **Graceful degradation** — `ErrorBoundary` + image fallback so failures never show a
   blank page or broken image.
6. **Supply chain** — `npm audit` in CI (`--audit-level=high`), committed lockfile.

## Alternatives considered
- **Add authentication / admin / a server API.** Rejected: there is no private
  functionality; adding it would create attack surface and PII obligations for no benefit.
- **Server-rendered CSP nonces / strict-dynamic.** Rejected: no server; the static build
  emits only `'self'` scripts, so `script-src 'self'` (no `unsafe-inline`) suffices.
- **Third-party WAF / rate limiter.** Rejected at app layer: no endpoints. The CDN host
  provides baseline DDoS protection.

## Consequences
- Strong, proportionate posture with low complexity; CI enforces it.
- Several "enterprise" phases are documented **N/A** (auth, sessions, multi-tenancy,
  audit logging, rate limiting, idempotency) — honest and revisitable.
- Adding any backend later **reopens** those phases; `CODE_REVIEW_STANDARDS.md` flags this.
- CSP must be updated in three places when adding an external origin (meta + 2 host files).
