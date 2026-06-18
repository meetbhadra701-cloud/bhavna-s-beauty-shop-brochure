# Architecture — Bhavana Beauty store

A static, client-side React SPA "web brochure" for a salon-product reseller. No backend.

## Stack
- **Build/runtime:** Vite + React 18 + TypeScript
- **Styling/UI:** Tailwind CSS, Radix Dialog (accessible modals/drawer), Framer Motion, lucide-react
- **State:** React Context + `useReducer` (cart), persisted to `localStorage`
- **Data:** static `src/data/products.json`, generated from `data-src/*.csv` by `scripts/build-data.mjs`
- **Tests/CI:** Vitest + Testing Library; GitHub Actions

## Module map
```
src/
  config.ts              store name, contact, MARKUP, checkout copy
  lib/
    pricing.ts           listPrice = round(base × 1.60 × 100)/100   (unit-tested)
    catalog.ts           pure filterProducts() + MAX_QUERY_LENGTH    (unit-tested)
    safe.ts              sanitizePhoneHref / buildMailtoHref / safeImageSrc (unit-tested)
    cart-context.tsx     reducer + sanitizeLines (tested) + provider/useCart
    announcer.tsx        single polite aria-live region
    types.ts             Product / Variant / CartLine
  components/
    ErrorBoundary, ProductImage (fallback), Header, Hero, FilterBar,
    ProductGrid, ProductCard, ProductModal, SizeSelector, QuantityStepper,
    CartDrawer, CheckoutModal, Footer
  App.tsx                filtering, search, modal/drawer orchestration
  main.tsx               ErrorBoundary → Announcer → Cart → App
```

## Request flow (runtime)
```mermaid
flowchart LR
  U[User browser] -->|HTTPS GET| H[(Static host / CDN)]
  H -->|index.html + /assets/* + /images/*| U
  U -.->|fonts CSS + woff2| GF[Google Fonts]
  subgraph Browser
    A[React SPA] --> PJ[bundled products.json]
    A --> LS[(localStorage cart)]
    A -->|mailto: / tel:| MAIL[User's mail/phone app]
  end
```

## Data flow (build → runtime)
```mermaid
flowchart TD
  CSV[data-src/*.csv] --> B[scripts/build-data.mjs]
  IMG[data-src/image_bundle.json] --> B
  B --> PJ[src/data/products.json]
  B --> PUB[public/images/*.jpg]
  PJ --> BUILD[vite build]
  PUB --> BUILD
  BUILD --> DIST[dist/ static files]
  DIST --> HOST[(Static host)]
```

## Trust boundaries
```mermaid
flowchart LR
  subgraph Untrusted[Untrusted: user input]
    Q[search text] 
    LSIN[localStorage contents]
  end
  subgraph App[App, in the browser]
    F[filterProducts — substring only]
    S[sanitizeLines — validate+clamp]
    SAFE[safe.ts — URL allow-lists]
  end
  Q --> F
  LSIN --> S
  App --> OUT[mailto:/tel: links]
  SAFE --> OUT
```
The only trust boundaries are **user input → app** (search, localStorage) and
**app → outbound links**. Both are mediated by pure, tested functions. There is no
server boundary because there is no server.

## Third-party integrations
- **Google Fonts** — CSS + font files (allow-listed in CSP). Degrades to system fonts.
- **Static host CDN** — TLS, caching, headers (see `DEPLOYMENT_SECURITY.md`).
- No analytics, tag managers, payment SDKs, or APIs.

## Deployment assumptions
Static hosting (Netlify/Vercel/Cloudflare Pages) with HTTPS, the committed security
headers applied, and `index.html` SPA fallback. See `DEPLOYMENT_SECURITY.md` and
`DISASTER_RECOVERY.md`.
