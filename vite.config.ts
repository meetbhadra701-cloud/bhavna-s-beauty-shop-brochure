import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Baseline Content-Security-Policy meta, injected into the PRODUCTION build only.
// (Dev is skipped so Vite's inline React-refresh preamble isn't blocked.)
// Authoritative headers — incl. HSTS, X-Frame-Options, frame-ancestors — are set by
// the host via public/_headers and vercel.json.
const CSP =
  "default-src 'self'; base-uri 'self'; object-src 'none'; " +
  "script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
  "font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; " +
  "connect-src 'self'; form-action 'self'; frame-src 'none'; upgrade-insecure-requests";

function cspMeta(): Plugin {
  return {
    name: "inject-csp-meta",
    apply: "build",
    transformIndexHtml(html) {
      return html.replace(
        "</title>",
        `</title>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cspMeta()],
});
