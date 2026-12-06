// The end-to-end tests: one per feature case, at every size. The built harness (the app on its test
// fakes, npm run harness:build) serves the app; E2E_DEV=1 runs them on the development server instead,
// E2E_BASE_URL on another copy (a reference version, run beside), and E2E_OUT says where each case's
// records go (docs/testing.md).
import { defineConfig } from "@playwright/test";
import { PHONE, SIZES } from "./support/sizes.ts";

const base = process.env.E2E_BASE_URL;
const dev = Boolean(process.env.E2E_DEV);

export default defineConfig({
  testDir: ".",
  testMatch: "**/*.e2e.ts",
  // Every case records its own files; a case runs alone, so they run side by side.
  fullyParallel: true,
  // Measured on this machine (2026-12-05): 14 runs the suite in half the time of 8, and steady.
  workers: process.env.E2E_WORKERS ? Number(process.env.E2E_WORKERS) : 14,
  retries: 0,
  timeout: 60_000,
  // The built harness must be as new as the app (not with E2E_BASE_URL or E2E_DEV).
  globalSetup: "./support/global-setup.ts",
  reporter: [["list"], ["json", { outputFile: `${process.env.E2E_OUT ?? "test-results"}/results.json` }]],
  outputDir: `${process.env.E2E_OUT ?? "test-results"}/playwright`,
  use: {
    baseURL: base ?? "http://localhost:5199",
    browserName: "chromium",
    // The app follows the system's reduced motion; the tests see the motion people see by default.
    reducedMotion: "no-preference",
    // A failed case keeps the screen it failed on; a passing one spends nothing on it.
    screenshot: "only-on-failure",
  },
  projects: SIZES.map((s) => ({
    name: s.name,
    use: {
      viewport: { width: s.width, height: s.height },
      deviceScaleFactor: s.scale,
      isMobile: s.phone,
      hasTouch: s.phone,
    },
    ...(s.phone ? { grep: PHONE } : { grepInvert: PHONE }),
  })),
  ...(base
    ? {}
    : {
        webServer: {
          command: dev ? "npm run harness" : "npm run harness:preview",
          url: "http://localhost:5199",
          // On the built harness, a server already on the port (a development server left running,
          // another run) would quietly be tested instead: the run refuses it.
          reuseExistingServer: dev,
          timeout: 120_000,
        },
      }),
});
