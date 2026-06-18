# Code Review Standards

## Required checks before merge (enforced by CI — `.github/workflows/ci.yml`)
- `npm run lint` — 0 errors
- `npm run typecheck` — passes
- `npm run test:coverage` — all tests pass; coverage thresholds met on `src/lib`
  (statements ≥ 90, functions ≥ 90, lines ≥ 90, branches ≥ 80)
- `npm run build` — succeeds
- `npm audit --audit-level=high` — no high/critical vulnerabilities

## Security checklist
- [ ] No new `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `new Function`.
- [ ] Any user-controlled value rendered as text only (React escaping), never as HTML.
- [ ] Any new URL built through `src/lib/safe.ts` helpers (never string-concatenated with
      user/dynamic input into `href`).
- [ ] No secret committed; nothing secret behind a `VITE_` variable (see `SECRETS_MANAGEMENT.md`).
- [ ] New external origins (scripts/fonts/images/connect) are added to the CSP in
      `index.html`, `public/_headers`, **and** `vercel.json`.

## Privacy checklist
- [ ] No new PII collection without updating `PRIVACY_AND_DATA_RETENTION.md` +
      `COMPLIANCE_NOTES.md` and adding a privacy notice near the input.
- [ ] No analytics/cookies added silently.

## Accessibility checklist (see `ACCESSIBILITY_AUDIT.md`)
- [ ] Semantic HTML; one `<h1>`; no skipped heading levels.
- [ ] Icon-only controls have `aria-label`; images have correct `alt` (or `alt=""` if decorative).
- [ ] Keyboard operable; visible focus; modals trap/return focus (Radix).
- [ ] Color is never the only signal; contrast ≥ 4.5:1 text / 3:1 UI.
- [ ] Respect `prefers-reduced-motion`.

## Testing checklist
- [ ] New pure logic in `src/lib` has unit tests.
- [ ] Every bug/security fix adds a regression test + a row in `REGRESSION_TESTS.md`.

## Error handling / performance
- [ ] No raw stack traces or sensitive detail shown to users.
- [ ] New failure modes degrade gracefully (fallback UI), per `RESILIENCE_TESTING.md`.
- [ ] Watch bundle size on large additions (`npm run build` prints gzip sizes).

## Dependencies
- Security patch/minor: fine with green CI. Major upgrades: dedicated PR + full regression.
- Remove unused packages; justify every new dependency.

## Code style
- TypeScript strict; no `any` without justification.
- Match existing Tailwind + component conventions; keep components small and focused.
