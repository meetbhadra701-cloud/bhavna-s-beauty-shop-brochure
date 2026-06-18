# ADR 0003 — Testing & CI Strategy

- Status: Accepted
- Date: 2026-06-18

## Context
A static brochure doesn't warrant a heavy test pyramid, but the parts that **must** be
correct — pricing math, search/input safety, cart integrity, safe URL building — deserve
strong, regression-proof tests and an automated gate.

## Decision
- **Unit-test the pure logic** in `src/lib` (`pricing`, `catalog`, `safe`, cart `reducer`
  + `sanitizeLines`) with Vitest, including injection payloads
  (`<script>`, `<img onerror>`, `javascript:`, `../../etc/passwd`, `' OR '1'='1`, `${7*7}`).
- **One jsdom component test** (`ProductCard`) proving malicious product data renders as
  inert, escaped text — covering the XSS-by-output-encoding claim.
- **Coverage thresholds** enforced only on the pure-logic surface (`src/lib/pricing|catalog|safe`):
  statements/functions/lines ≥ 90, branches ≥ 80. React provider/UI code is verified by
  the component test plus accessibility/visual checks rather than coverage numbers.
- **CI** (`.github/workflows/ci.yml`): install → lint → typecheck → test+coverage → build
  → `npm audit --audit-level=high`, on push and PR.
- **Regression discipline:** every fix adds a test and a row in `REGRESSION_TESTS.md`.

## Alternatives considered
- **Full E2E (Playwright/Cypress).** Deferred: valuable but heavyweight for a brochure;
  the critical logic is pure and unit-tested, and flows were verified manually + via DOM
  audits. Can be added later for the browse→cart→checkout happy path.
- **Global 80% coverage across all of `src`.** Rejected: it would force low-value tests on
  presentational components and animation wrappers, or fail CI; thresholds are scoped to
  logic where coverage is meaningful (and is 90–100% there).

## Consequences
- Fast, reliable CI that blocks real regressions in pricing/security/cart logic.
- Honest coverage story (high where it matters; documented scope).
- Raising the bar later = add E2E and widen coverage `include` as UI logic grows
  (documented in `CODE_REVIEW_STANDARDS.md`).
