# Resilience & Graceful Degradation

How the brochure behaves when things fail. No fake chaos engineering — these are the
real failure modes for a static SPA and what we do about each.

| Failure | Behavior | Mechanism |
|---|---|---|
| A product image fails to load (CDN hiccup, deleted file, blocked) | Shows a branded gradient placeholder with the brand initial — never a broken-image icon | `ProductImage` component `onError` → fallback (`src/components/ProductImage.tsx`) |
| An image source is missing/unsafe | Same branded placeholder | `safeImageSrc()` returns `null` → placeholder |
| A render error anywhere in the tree | Calm full-page fallback with a "Reload" button **and the phone/email** so the user can still order | `ErrorBoundary` (`src/components/ErrorBoundary.tsx`) |
| Google Fonts fails / is blocked | Text still renders in the system serif/sans fallback stack | `font-family` fallbacks in `tailwind.config.ts` |
| Corrupt/tampered `localStorage` cart | Ignored; cart resets to empty instead of crashing | `sanitizeLines()` validates shape + clamps (`src/lib/cart-context.tsx`) |
| User clicks an empty-cart "Checkout" | Friendly "your cart is empty" message | `CheckoutModal` empty state |
| Filters/search yield nothing | "No products match those filters" empty state | `ProductGrid` empty state |
| `prefers-reduced-motion` | Animations downgrade to instant | `useReducedMotion()` + CSS media query in `src/index.css` |
| JavaScript disabled | The app is an SPA and requires JS; users see the static HTML shell. (Acceptable for a brochure; documented, not a regression.) | — |

## No external runtime dependencies to break
The app makes **no runtime API calls**. There is no "product API" or "analytics script"
whose outage could take the site down — product data is bundled at build time. Circuit
breakers / retry / fallback-to-cache for third-party services are therefore **N/A**
(see `SECURITY_AUDIT.md` Phases 21–22).

## How to exercise these
- Image fallback: in DevTools, block `/images/*` (Network → block request URL) and reload.
- Error boundary: temporarily throw in a component, or set a bad `products.json`, in dev.
- Cart sanitizer: run `localStorage.setItem('bbs-cart-v1','{"x":1}')` in the console, reload —
  the app starts with an empty cart instead of crashing (covered by `cart-context.test.ts`).
