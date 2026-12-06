import { mkdtempSync, mkdirSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { newestOf, staleness } from "./harness-build.ts";

/** A folder with files changed at the given times (seconds), each test its own. */
function tree(files: Record<string, number>): string {
  const root = mkdtempSync(join(tmpdir(), "harness-build-"));
  for (const [path, at] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), "");
    utimesSync(join(root, path), at, at);
  }
  return root;
}

describe("the built harness is as new as what it's built from", () => {
  it("finds the newest file among folders and files, and skips what isn't there", () => {
    const root = tree({ "src/a.ts": 100, "src/deep/b.ts": 300, "vite.config.ts": 200 });
    const newest = newestOf(root, ["src", "vite.config.ts", "missing.ts"]);
    expect(newest).toEqual({ path: join("src", "deep", "b.ts"), at: 300_000 });
  });

  it("says what to do when there's no build, or a source changed after it", () => {
    const newest = { path: "src/a.ts", at: 2_000 };
    expect(staleness(undefined, newest)).toBe(
      "There's no built harness: build it with `npm run harness:build` (scripts/e2e does it on its own).",
    );
    expect(staleness(1_000, newest)).toBe(
      "src/a.ts changed after the harness was built: build it with `npm run harness:build` (scripts/e2e does it on its own).",
    );
    expect(staleness(3_000, newest)).toBeUndefined();
  });
});
