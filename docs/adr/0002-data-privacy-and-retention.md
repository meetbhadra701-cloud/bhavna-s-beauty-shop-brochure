# ADR 0002 — Data Privacy & Retention

- Status: Accepted
- Date: 2026-06-18

## Context
The brochure must let shoppers express purchase intent without us building a backend or
becoming a data controller for sensitive personal data. We needed a privacy posture that
is honest (no fake GDPR/HIPAA claims) and minimizes data collection.

## Decision
**Collect no personal data in the app.** Ordering is a mock flow:
- The cart lives only in the shopper's `localStorage` (product/size/qty; no PII) and never
  leaves the device.
- "Email/Call your order" opens the shopper's **own** mail/phone app via `mailto:`/`tel:`.
  Any data we receive arrives in our ordinary inbox, not through an app-controlled pipeline.
- No cookies, no analytics, no trackers.
- A short privacy notice is shown at checkout; "We don't sell your personal information."

## Alternatives considered
- **A real contact/order form posting to a server or form service (Formspree, etc.).**
  Rejected for now: it would make us collect/store PII, likely triggering GDPR/CCPA
  obligations (consent, retention, deletion workflow). Documented as a future option that
  requires re-doing the privacy/compliance phases.
- **Analytics (GA/Plausible).** Rejected: not needed for a brochure; would add cookies/PII
  considerations.

## Consequences
- GDPR/CCPA exposure is minimal today; HIPAA is firmly N/A (`COMPLIANCE_NOTES.md`).
- No database/backups needed for personal data (`DISASTER_RECOVERY.md`).
- Deletion requests are trivial (delete the email the user sent).
- If a server-side form or analytics is added later, `PRIVACY_AND_DATA_RETENTION.md` and
  `COMPLIANCE_NOTES.md` must be revised and a consent mechanism added.
