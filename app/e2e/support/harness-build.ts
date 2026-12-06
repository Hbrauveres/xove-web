// The built harness (`npm run harness:build`), which the tests run on: where it lives, what it's built
// from, and whether it's older than those sources. A stale build would test yesterday's app.
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

/** Where the harness is built, from the app's folder. */
export const BUILD_DIR = "e2e/.harness-build";

/** What the build is made from, from the app's folder: a change in any of them needs a new build. */
export const BUILT_FROM = [
  "src",
  "e2e/harness",
  "index.html",
  "vite.config.ts",
  "postcss.config.js",
  "tsconfig.json",
  "tsconfig.app.json",
  "package-lock.json",
];

/** A file and when it last changed (ms since the epoch). */
export type Changed = { path: string; at: number };

/** The most recently changed file among `paths` (folders searched whole) under `root`; what's missing is skipped. */
export function newestOf(root: string, paths: string[]): Changed | undefined {
  let newest: Changed | undefined;
  const look = (path: string) => {
    const full = join(root, path);
    if (!existsSync(full)) return;
    const stat = statSync(full);
    if (stat.isDirectory()) {
      for (const name of readdirSync(full)) look(join(path, name));
    } else if (!newest || stat.mtimeMs > newest.at) {
      newest = { path: relative(".", path), at: stat.mtimeMs };
    }
  };
  paths.forEach(look);
  return newest;
}

/** Why the build can't be used, with what to run; undefined when it's as new as its sources. */
export function staleness(builtAt: number | undefined, newest: Changed | undefined): string | undefined {
  const fix = "build it with `npm run harness:build` (scripts/e2e does it on its own)";
  if (builtAt === undefined) return `There's no built harness: ${fix}.`;
  if (newest && newest.at > builtAt) return `${newest.path} changed after the harness was built: ${fix}.`;
  return undefined;
}
