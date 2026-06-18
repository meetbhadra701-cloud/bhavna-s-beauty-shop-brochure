# Regression Tests

Each hardening fix has a test that fails if the issue regresses. Run all with:

```bash
npm test            # all unit/component tests
npm run test:coverage   # + coverage thresholds (pure logic)
```

| # | Issue / risk | Fix | Test(s) | File |
|---|---|---|---|---|
| 1 | Pricing must be exactly `base × 1.60` (and the earlier charm-`.99` must not creep back) | `toListPrice` exact cents | "60% markup, exact cents" suite | `src/lib/pricing.test.ts` |
| 2 | Search must treat input as literal text (no XSS/injection interpretation) and not crash on payloads | Pure substring filter + length cap | "handles injection payload safely" (parametrized: `<script>`, `<img onerror>`, `javascript:`, `../../etc/passwd`, `' OR '1'='1`, `${7*7}`) | `src/lib/catalog.test.ts` |
| 3 | Overlong search input could cause runaway work | `MAX_QUERY_LENGTH` cap (80) | "caps absurdly long queries" | `src/lib/catalog.test.ts` |
| 4 | `tel:` href must never carry a `javascript:`/script payload | `sanitizePhoneHref` digit allow-list | "strips any injection attempt" | `src/lib/safe.test.ts` |
| 5 | `mailto:` fields must be percent-encoded; address sanitized | `buildMailtoHref` | "percent-encodes…", "strips unsafe characters" | `src/lib/safe.test.ts` |
| 6 | Image `src` must reject `javascript:`/`data:`/`vbscript:`/`file:` | `safeImageSrc` allow-list | "rejects dangerous schemes" | `src/lib/safe.test.ts` |
| 7 | Tampered/corrupt localStorage must not crash the app or yield NaN prices | `sanitizeLines` validation | "rejects non-arrays", "drops malformed entries", "clamps tampered quantities" | `src/lib/cart-context.test.ts` |
| 8 | Cart quantity must be clamped (no negative/huge/duplicate-explosion) | `clampQty` + reducer | "clamps quantity to a sane maximum", "removes a line when quantity hits zero" | `src/lib/cart-context.test.ts` |
| 9 | A malicious product name must render as inert text, not markup | React output encoding (no raw-HTML sinks) | "renders a malicious product name as inert text" | `src/components/ProductCard.test.tsx` |

## Adding a regression test
When you fix a bug or security issue:
1. Write a test that **fails** against the un-fixed code.
2. Apply the fix; confirm it passes.
3. Add a row to this table.
