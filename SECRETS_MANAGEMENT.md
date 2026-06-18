# Secrets Management

## Status: No secrets exist in this project

This is a static brochure with no backend, so there are **no API keys, service-role
keys, database URLs, SMTP credentials, OAuth secrets, webhook secrets, or tokens** of
any kind.

### Verification performed
- `grep -rniE "api[_-]?key|secret|token|password|service[_-]?role|supabase|firebase|stripe|smtp|webhook" src/` → **no real secrets**.
- No `import.meta.env` / `process.env` usage in `src/`.
- No `.env` / `.env.local` files are committed.

### Controls in place
- `.gitignore` ignores `.env` and `.env.*` (except `.env.example`).
- `.env.example` documents that **no env vars are currently used** and explains the
  rule for any future addition.

### Rules for any future contributor
1. **Never** commit a real secret. Put it only in the hosting provider's encrypted
   environment settings.
2. Anything prefixed `VITE_` is **inlined into the public browser bundle** — treat it
   as public. Never put a secret behind a `VITE_` variable.
3. A real secret (e.g. an email-sending API key) belongs only in a **server** function
   (which this project does not currently have). Adding one means adding a backend and
   re-doing the relevant phases of `SECURITY_AUDIT.md`.

### Secrets found that must be rotated
**None.** No secret was found committed to this repository.
