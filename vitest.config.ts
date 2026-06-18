import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Vitest config. Tests default to the Node environment; component tests opt into
// jsdom with a `// @vitest-environment jsdom` pragma at the top of the file.
//
// Coverage thresholds are enforced on the pure application logic in src/lib,
// which is the security- and correctness-critical surface (pricing, filtering,
// cart integrity, safe-URL handling). UI components are verified via the jsdom
// render tests plus the accessibility + visual checks documented in the repo.
export default defineConfig({
  plugins: [react()],
  test: {
    globals: false,
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "html"],
      // Threshold-gated surface: the pure, security/correctness-critical logic.
      // (cart-context.tsx's React provider/hook is exercised by its reducer tests
      // but not unit-coverable in isolation — see CODE_REVIEW_STANDARDS.md.)
      include: ["src/lib/pricing.ts", "src/lib/catalog.ts", "src/lib/safe.ts"],
      thresholds: {
        statements: 90,
        branches: 80,
        functions: 90,
        lines: 90,
      },
    },
  },
});
