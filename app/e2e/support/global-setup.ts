// Before any case: the tests run on the built harness, so it must be as new as the app it's built
// from. Not when they run elsewhere (E2E_BASE_URL) or on the development server (E2E_DEV).
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { BUILD_DIR, BUILT_FROM, newestOf, staleness } from "./harness-build.ts";

export default function globalSetup(): void {
  if (process.env.E2E_BASE_URL || process.env.E2E_DEV) return;
  const marker = join(BUILD_DIR, "index.html");
  const builtAt = existsSync(marker) ? statSync(marker).mtimeMs : undefined;
  const why = staleness(builtAt, newestOf(".", BUILT_FROM));
  if (why) throw new Error(why);
}
