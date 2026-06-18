# Audit Logging

## Status: N/A (with reason)

Tamper-evident / structured audit logging is **not applicable** to this app:

- There is **no backend**, so there are no server-side actions to log.
- There is **no authentication** (no login/logout/failed-auth events).
- There is **no admin/CMS**, no product mutations at runtime (product data is static and
  changed only at build time via `scripts/build-data.mjs`, tracked in version control).
- There are **no orders, payments, or bookings** recorded anywhere.
- Form "submissions" are `mailto:`/`tel:` links handled by the user's own apps — there is
  nothing on our side to record.

The only runtime diagnostic is `console.error` in the `ErrorBoundary`, which logs a render
failure to the browser console (never to a server, and never including secrets or PII).

## If a backend is added later
Introduce structured, append-only logging for: auth events, admin/product mutations,
form submissions, and any payment/order state changes — with timestamps, event IDs, and
request IDs, and **without** logging secrets or unnecessary PII. A hash-chained
(tamper-evident) log is appropriate for admin/financial mutations at that point.
