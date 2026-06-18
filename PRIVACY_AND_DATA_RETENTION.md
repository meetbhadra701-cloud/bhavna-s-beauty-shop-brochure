# Privacy & Data Retention

_This is operational documentation, not legal advice._

## What PII this app collects: effectively none
The brochure has **no form that submits to a server** and **no analytics**. It cannot
collect, store, or transmit personal data on its own.

| Data | Collected by the app? | Detail |
|---|---|---|
| Name, email, phone, address | **No** | There is no input field for these. |
| Message / inquiry text | **No** (not by the app) | If the user taps "Email your order", their own mail client opens a draft **to us**. Any data we then receive arrives in our **inbox**, not via this app. |
| Order / cart contents | **Local only** | Stored in the browser's `localStorage` (`bbs-cart-v1`) on the user's own device. Product + size + quantity only. Never transmitted. |
| Payment info | **No** | No checkout/payment exists. |
| Cookies | **No** | The app sets no cookies. |
| Analytics IDs / trackers | **No** | None integrated. |
| IP address | **Host logs only** | Standard web-server access logs at the hosting provider; outside the app's control. |

## Why the minimal data exists
- `localStorage` cart: purely to remember a shopper's selections between page loads for
  convenience. It is functional, not analytical, and never leaves the device.

## Retention & deletion
- **Cart (localStorage):** controlled entirely by the user. Cleared by emptying the cart,
  clearing site data, or using a private window. We have no server copy to retain or delete.
- **Emails the user chooses to send us:** retained in our normal email inbox per ordinary
  business practice. Deletion request = email us and we delete the message thread.
- **Host access logs:** retained per the hosting provider's policy (typically days–weeks).

## Access
- Only the business owner accesses emails customers send.
- No internal dashboard or database exists.

## Marketing consent
- The app does **not** sign anyone up for marketing and has no newsletter. If a newsletter
  is added later, it must collect explicit opt-in consent (see `COMPLIANCE_NOTES.md`).

## Privacy notice shown to users
The checkout dialog displays:
> "By contacting us with your order you agree that we may use your details to respond to
> your inquiry. We don't sell your personal information."

## If a contact form or analytics is added later
Re-evaluate this document and `COMPLIANCE_NOTES.md`: you'd then be collecting PII and may
trigger GDPR/CCPA obligations (consent banner, deletion process, data processing records).
