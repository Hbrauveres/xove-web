// One case's record at one size: the named elements' state before and after the action, each taken
// at a still moment (still-moment.ts), every animation frame while it happens (track.ts), and a
// screenshot after it. With E2E_STRIP=1 (set when rerunning what failed) also one before it and a strip
// of screenshots through it, for the eye: a passing case doesn't spend the time. Written under
// E2E_OUT/observations/<case>/<size>/, where the comparison and the report read them.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Locator, Page, TestInfo } from "@playwright/test";
import type { Frame } from "./frames.ts";
import { caseOf, recordDir } from "./records.ts";
import { stateOf, type ElementState } from "./state.ts";
import { atAStillMoment } from "./still-moment.ts";
import { awakeThrough } from "./awake.ts";
import { spend, untilStill } from "./timing.ts";
import { startTracking } from "./track.ts";

/** How much longer than strip × gap the strip may take before it stops (ms). */
const STRIP_SLACK_MS = 400;

/** Whether this run takes the pictures before and through each change (a rerun of what failed). */
const pictures = (): boolean => process.env.E2E_STRIP === "1";

export interface Observation {
  before: Record<string, ElementState>;
  after: Record<string, ElementState>;
  frames: Frame[];
}

export interface ObserveOptions {
  /** How many screenshots the strip takes through the change (with E2E_STRIP=1), and how far apart (ms). */
  strip?: number;
  gap?: number;
  /**
   * After the action, the recording runs until the page is still; `settle` keeps it running that
   * much longer, for a behaviour that is a time (ms, a named constant from timing.ts).
   */
  settle?: number;
}

/** Records `action` on `page`, watching `targets`; returns what it saw. */
export async function observe(
  page: Page,
  info: TestInfo,
  targets: Record<string, Locator>,
  action: () => Promise<void>,
  { strip = 8, gap = 40, settle = 0 }: ObserveOptions = {},
): Promise<Observation> {
  const dir = recordDir(info);
  mkdirSync(dir, { recursive: true });
  // A case may observe more than once: the last observation's strip alone is kept, with no frame of an
  // earlier, longer one left behind in it.
  for (const f of readdirSync(dir)) if (f.startsWith("strip-")) rmSync(join(dir, f));
  // The "before" is the page at rest: a fade or a panel still opening from the last step would be
  // caught at a different frame each run.
  const shots = pictures() ? strip : 0;
  // The stage's controls shown now stay so through the wait, and the action has their whole wait
  // (awake.ts).
  const before = await awakeThrough(page, () =>
    atAStillMoment(page, async () => {
      const state = await stateOf(targets);
      if (shots) await page.screenshot({ path: join(dir, "before.png") });
      return state;
    }),
  );
  const stop = await startTracking(page, targets);
  // The strip is for the eye: small shots (CSS pixels, JPEG) and a time limit, so on a big screen it
  // doesn't outlast what it watches (the controls fade ~2.5 s after the last move).
  const until = Date.now() + shots * gap + STRIP_SLACK_MS;
  const shoot = async () => {
    for (let i = 0; i < shots && Date.now() < until; i++) {
      await page.screenshot({
        path: join(dir, `strip-${String(i).padStart(2, "0")}.jpg`),
        scale: "css",
        type: "jpeg",
        quality: 70,
      });
      await spend(page, gap);
    }
  };
  await Promise.all([action(), shoot()]);
  // From the action's end, the controls shown then are kept up while the page comes to rest.
  const { frames, after } = await awakeThrough(page, async () => {
    await untilStill(page);
    if (settle) await spend(page, settle);
    const frames = await stop();
    const after = await atAStillMoment(page, async () => {
      const state = await stateOf(targets);
      await page.screenshot({ path: join(dir, "after.png") });
      return state;
    });
    return { frames, after };
  });
  const record: Observation = { before, after, frames };
  writeFileSync(join(dir, "state.json"), JSON.stringify({ case: caseOf(info), size: info.project.name, ...record }));
  return record;
}
