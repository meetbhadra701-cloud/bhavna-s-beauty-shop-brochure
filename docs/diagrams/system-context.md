# System Context Diagram

```mermaid
C4Context
  title System Context — Bhavana Beauty store

  Person(shopper, "Shopper", "Browses the catalog, builds a cart, contacts the store to order")
  Person(owner, "Store owner (Bhavna)", "Receives orders by phone/email; updates the catalog in source")

  System(brochure, "Bhavana Beauty store", "Static React SPA brochure. No backend. Cart in localStorage. Mock checkout via mailto/tel.")

  System_Ext(host, "Static host / CDN", "Netlify / Vercel / Cloudflare Pages. Serves files over HTTPS with security headers.")
  System_Ext(fonts, "Google Fonts", "Serves web-font CSS and woff2 files")
  System_Ext(mailphone, "User's mail/phone app", "Opens a pre-filled email or dial from a mailto:/tel: link")

  Rel(shopper, brochure, "Uses (HTTPS)")
  Rel(brochure, host, "Served from")
  Rel(brochure, fonts, "Loads fonts from")
  Rel(shopper, mailphone, "Sends order via", "mailto:/tel:")
  Rel(mailphone, owner, "Delivers order to")
  Rel(owner, brochure, "Updates catalog in source, redeploys")
```

## Notes
- The brochure stores **no shopper data server-side**. The only "submission" path is the
  shopper's own mail/phone app, which delivers to the owner's inbox/phone.
- Catalog updates are a **source-code + redeploy** operation, not a runtime CMS.
- See `docs/architecture.md` for request/data-flow and trust-boundary diagrams.
