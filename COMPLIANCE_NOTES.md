# Compliance Notes

**Not legal advice.** This is an engineering assessment of regulatory applicability for
the current app. Confirm with counsel before making public compliance claims.

## Summary
Because the app collects **no personal data** (no forms-to-server, no cookies, no
analytics — see `PRIVACY_AND_DATA_RETENTION.md`), most data-protection obligations are
**not triggered** in its current form.

## GDPR (EU/EEA)
- **Current applicability: minimal.** No personal data is collected or processed by the
  app. No cookies/consent banner required because no non-essential cookies or trackers
  are set. `localStorage` use is strictly functional (the cart) and stores no PII.
- **If contact form / newsletter / analytics is added:** GDPR likely applies for EU
  visitors. You would need: a lawful basis (usually consent for marketing), a privacy
  policy, a way to honor access/deletion requests, and possibly a cookie-consent banner.

## HIPAA (US)
- **Not applicable.** This is a consumer beauty-product brochure. It does not handle
  Protected Health Information and is neither a covered entity nor a business associate.
  **Do not claim HIPAA compliance.**

## CCPA / CPRA (California)
- **Likely not triggered today** (no sale/sharing of personal information; minimal/no PII
  collection). Applicability also depends on business revenue/volume thresholds.
- The UI already states **"We don't sell your personal information."** If a contact form
  or analytics is later added, revisit "Do Not Sell/Share" and disclosure requirements.

## Cookies / analytics
- None present. If added, disclose them and (for EU) gate non-essential ones behind consent.

## Consent & data-subject requests (current process)
- Access/deletion requests reduce to: "delete the email you sent us." There is no database.
- Document a real DSAR workflow here if/when server-side data collection is introduced.
