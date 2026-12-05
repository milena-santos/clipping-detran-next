import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "happy-dom",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reportsDirectory: "./coverage",
      include: [
        "src/lib/articles/**/*.ts",
        "src/lib/dates/**/*.ts",
        "src/lib/env.ts",
        "src/lib/api/errors.ts",
        "src/lib/api/client.ts",
        "src/lib/api/articles-range.ts",
        "src/lib/auth/token.ts",
      ],
      exclude: ["src/lib/**/*.test.ts"],
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 90,
        statements: 90,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
