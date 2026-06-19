# Bhavana Beauty store — Interactive Web Brochure

A luxury, client-side product showcase ("web brochure") for reselling salon-grade
hair & body care. Browse 257 products across 6 brands, add to a cart, and "check out"
into a manual-order summary. **No backend, no payments** — orders are placed by phone/text/email.

Built with **React + TypeScript + Vite + Tailwind CSS + Framer Motion**, with accessible
Radix UI dialogs. Targets **WCAG 2.2 AA**.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

Other scripts:

```bash
npm run build    # type-check + production build (dist/)
npm run preview  # preview the production build
npm run test     # pricing unit tests (Vitest)
npm run data     # rebuild src/data/products.json from data-src/
```

## Pricing

Retail prices are derived from SalonCentric **wholesale** prices with a **60% markup**,
rounded to exact cents. The rule lives in one place — `src/lib/pricing.ts`:

```
listPrice = round(basePrice × 1.60 × 100) / 100     // exact cents
```

- Markup is applied to the **regular** wholesale price (source sale prices are ignored).
- Examples: $20.00 → **$32.00**, $16.43 → **$26.29**, $17.51 → **$28.02**.

## Rebrand / edit contact info

Everything is in `src/config.ts`:

```ts
export const STORE_NAME = "Bhavana Beauty store";
export const CONTACT_PHONE = "650-252-0327";
export const CONTACT_EMAIL = "bhanvabhanushali84@gmail.com";
export const MARKUP = 1.75;
```

## Data pipeline

Source files live in `data-src/`:

- `*.csv` — the six brand catalogs (category, product, description, sizes & wholesale prices).
- `product_images.json` — product name → image URL map (scraped).
- `image_bundle.json` — base64 image data (decoded into `public/images/` once).

`scripts/build-data.mjs` parses the CSVs, computes listing prices, matches images, and
writes the typed dataset to `src/data/products.json` (consumed by the app). Re-run with
`npm run data` after editing any CSV.

## Architecture

```
src/
  config.ts              store name, contact, markup, checkout copy
  lib/
    pricing.ts           charm .99 markup util (unit-tested)
    cart-context.tsx     cart state (useReducer) + localStorage
    announcer.tsx        single polite aria-live region
    types.ts             Product / Variant / CartLine
  components/
    Header  Hero  FilterBar  ProductGrid  ProductCard
    ProductModal  SizeSelector  QuantityStepper
    CartDrawer  CheckoutModal  Footer
  App.tsx                filtering, search, modal/drawer orchestration
```

## Notes

- Prices are estimated retail captured **2026-06-17**; brand names, product names and
  images are trademarks of their respective owners, shown for catalog reference only.
- The cart persists in `localStorage` (`bbs-cart-v1`).
