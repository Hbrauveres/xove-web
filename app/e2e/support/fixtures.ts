// The `test` every case uses: Playwright's, plus the page's randomness seeded (random.ts), the
// voices' hush switch (hush.ts), the pointer's watch (awake.ts) and, with E2E_COVERAGE=1 (a runner sets it), the record of the app's
// files the case ran, written to its records' files.json (coverage.ts).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test as base } from "@playwright/test";
import type { RawSourceMap } from "source-map-js";
import { filesRan, UNKNOWN } from "./coverage.ts";
import { RANDOM_SEED, seedRandom } from "./random.ts";
import { recordDir } from "./records.ts";
import { awakeScript } from "./awake.ts";
import { installHush } from "./hush.ts";

export { expect } from "@playwright/test";

/** Each script's source map, fetched once per worker from where the script was served. */
const maps = new Map<string, Promise<RawSourceMap | undefined>>();
const mapFor = (url: string): Promise<RawSourceMap | undefined> => {
  if (!maps.has(url)) {
    const fetched = fetch(`${url.split("?")[0]}.map`)
      .then((r) => (r.ok ? (r.json() as Promise<RawSourceMap>) : undefined))
      .catch(() => undefined);
    maps.set(url, fetched);
  }
  return maps.get(url) as Promise<RawSourceMap | undefined>;
};

export const test = base.extend<{ steadyRandom: void; hushable: void; coverage: void }>({
  // On the context, so a page the case opens itself draws from the seed too.
  steadyRandom: [
    async ({ context }, use) => {
      await context.addInitScript(seedRandom, RANDOM_SEED);
      await use();
    },
    { auto: true },
  ],
  // The voices' hush switch, on every page, so a record can take them silent (still-moment.ts), and the
  // pointer's watch, so it can keep the stage's controls awake while it waits (awake.ts).
  hushable: [
    async ({ context }, use) => {
      await context.addInitScript(installHush);
      await context.addInitScript({ content: awakeScript() });
      await use();
    },
    { auto: true },
  ],
  coverage: [
    async ({ page }, use, info) => {
      if (process.env.E2E_COVERAGE !== "1") return use();
      await page.coverage.startJSCoverage({ resetOnNavigation: false });
      await use();
      // A case that closed its own page took its coverage with it: "*", it may have run anything.
      const files = page.isClosed() ? [UNKNOWN] : await filesRan(await page.coverage.stopJSCoverage(), mapFor);
      const dir = recordDir(info);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "files.json"), JSON.stringify(files));
    },
    { auto: true },
  ],
});
