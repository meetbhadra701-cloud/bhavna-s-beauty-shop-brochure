/**
 * Safe URL builders for the mock-checkout contact links.
 *
 * The catalog has no server: "ordering" happens via `tel:` / `mailto:` links.
 * Even though the inputs here are our own constants + static product data,
 * we defensively sanitize so that a future change (e.g. a user-supplied note)
 * can never inject a `javascript:` scheme or break out of the URL.
 */

/** Keep only digits and a single leading "+" — safe for a `tel:` href. */
export function sanitizePhoneHref(raw: string): string {
  const digits = (raw || "").replace(/[^\d+]/g, "");
  const plus = digits.startsWith("+") ? "+" : "";
  return "tel:" + plus + digits.replace(/\+/g, "");
}

/** Build a `mailto:` href with every field percent-encoded. */
export function buildMailtoHref(email: string, subject: string, body: string): string {
  // strip anything that isn't a normal email character from the address
  const addr = (email || "").replace(/[^a-zA-Z0-9.@_+-]/g, "");
  const params = new URLSearchParams({ subject, body }).toString();
  return `mailto:${addr}?${params}`;
}

/**
 * Allow only http(s) and protocol-relative image sources, or local/relative
 * paths. Anything with a `javascript:`/`data:`/`vbscript:` scheme is rejected.
 * Returns the original src if safe, else null (caller shows a placeholder).
 */
export function safeImageSrc(src: string | null | undefined): string | null {
  if (!src) return null;
  const s = src.trim();
  if (/^\s*(javascript|data|vbscript|file):/i.test(s)) return null;
  if (/^(https?:)?\/\//.test(s)) return s; // absolute / protocol-relative
  if (s.startsWith("/") || s.startsWith("./") || s.startsWith("images/")) return s; // local
  return null;
}
