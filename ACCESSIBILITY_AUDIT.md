# Accessibility Audit (WCAG 2.2 AA)

The UI was built against a WCAG 2.2 AA checklist produced by an accessibility review,
then re-reviewed against the built files. This documents the current state.

## Status: conforms to WCAG 2.2 AA for the implemented surface

## Verified (DOM audit on the running app)
- Exactly **one `<h1>`** (the hero); heading order `h1 → h2 → h3` with no skips.
- Landmarks present: `<header>`, `<main>`, `<footer>`, `role="search"`.
- **All product images have `alt`** (brand + name) or are correctly marked decorative
  (`alt=""`) where the name is adjacent text.
- **No icon-only button without an accessible name** (cart, qty ±, dialog close, remove).
- Filter chips expose `aria-pressed`; size selector is a proper `role="radiogroup"`.
- Search inputs are labeled (visually-hidden `<label>`), `type="search"`, `maxLength`.
- Skip link ("Skip to products") moves focus into the catalog region.

## Implemented behaviors
| Area | Implementation |
|---|---|
| Keyboard | Everything operable; filter chips, size radios (arrow keys + Home/End), steppers, dialogs. |
| Focus management | Radix Dialog traps focus + restores to trigger + `Esc` to close (modal, cart drawer, checkout). |
| Sold-out sizes | Reachable via arrow keys and announced as "unavailable" (not conveyed by color alone — also strikethrough + "sold out" text). |
| Live regions | One polite `role="status"` region announces add-to-cart and filter result counts. |
| Color/contrast | Ink `#1a1714` on cream `#faf7f2` ≈ 15:1; gold-deep `#7c6038` used only where ≥ 4.5:1; never color as the sole signal. |
| Focus ring | Visible 2px ink `:focus-visible` outline with offset; cards use `focus-within` ring. |
| Reduced motion | `useReducedMotion()` + `prefers-reduced-motion` CSS disable animations. |
| Page title / meta | Descriptive `<title>` + meta description in `index.html`. |
| Cards | Product name is a real `<h3>` containing a stretched-link button → navigable heading, single clean accessible name, no duplicated alt. |
| Errors | `ErrorBoundary` fallback is semantic and keyboard-usable. |

## Automated/Tests
- `src/components/ProductCard.test.tsx` asserts a single accessible "view" button and
  inert (escaped) rendering of malicious text.
- Manual axe/keyboard pass recommended after significant UI changes (see below).

## How to re-test
- **Keyboard:** Tab through hero → filters → cards → open a product → choose size → add →
  open cart → checkout, using only the keyboard.
- **Screen reader:** VoiceOver (Cmd-F5) / NVDA — verify headings, button names, size
  radios, and the "added to cart" announcement.
- **Automated:** run axe DevTools (browser extension) against `npm run preview`.

## Known limitations
- Requires JavaScript (SPA). Acceptable for a brochure; no SSR fallback content.
- Real assistive-tech testing (NVDA/JAWS/VoiceOver) should be repeated after major UI changes.
