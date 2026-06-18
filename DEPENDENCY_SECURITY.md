# Dependency Security

## Current status
- `npm audit` → **0 vulnerabilities** (as of 2026-06-18).
- CI runs `npm audit --audit-level=high` on every push/PR and fails on high/critical.
- A committed `package-lock.json` pins the full dependency tree.

## Runtime dependencies (small, mainstream, maintained)
| Package | Purpose |
|---|---|
| `react`, `react-dom` | UI runtime |
| `framer-motion` | Animations |
| `@radix-ui/react-dialog` | Accessible modal/drawer primitives |
| `lucide-react` | Icons |
| `clsx`, `tailwind-merge` | className helpers |

Dev-only: Vite, TypeScript, Tailwind, ESLint, Vitest, Testing Library, jsdom.

## Outdated (non-security) — deferred intentionally
| Package | Current | Latest | Decision |
|---|---|---|---|
| `tailwindcss` | 3.4.x | 4.x | **Hold** — v4 is a major rewrite (new engine/config). Not worth the migration risk for a shipping brochure. |
| `lucide-react` | 1.20 | 1.21 | Safe minor; bump opportunistically. |
| `@types/node` | 24 | 25 | Dev types only; no runtime impact. |

None of the above are security issues.

## Policy
- Patch/minor security updates: apply promptly; re-run `npm test` + `npm run build`.
- Major upgrades: only with a dedicated PR and full regression run.
- Remove unused packages. (The Vite scaffold left `src/assets/{react,vite}.svg`; they are
  unreferenced and may be deleted — harmless, not a vulnerability.)
- Unresolved vulnerabilities, if any ever appear, are documented here with rationale and
  a mitigation/upgrade plan. **Currently: none.**

## How to check
```bash
npm audit
npm outdated
```
