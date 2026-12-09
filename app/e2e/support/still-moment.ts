// The moment a record is taken: the same on every run. What moves on its own (an endless animation,
// a voice's cue) is caught at a different point each time, so a record of it can't be compared.
import { expect, type Page } from "@playwright/test";

/** What a voice lights while it sounds: a button's cue, a face's ring. */
const TALKING = '[data-cue="talking"], [data-talking]';
/** How long a record waits for every cue to go out once the voices are hushed (ms). */
const SILENCE_WAIT_MS = 5_000;
/**
 * How long the page must go unchanged before a record (ms): longer than every short wait the app
 * makes before showing a result (a search's pause, a tooltip's rest, a swap), so none lands after it.
 */
const QUIET_MS = 500;
/** How long a page may keep changing before a record gives up (ms). */
const QUIET_TIMEOUT_MS = 10_000;
/**
 * Changes that run on their own and say nothing a record keeps: inline styles (a meter's level, a
 * position). The voices' cues count: hushed, they settle like the rest.
 */
const RESTLESS = ["style"];

type Held = { held?: { animation: Animation; at: CSSNumberish | null }[][] };

/**
 * Holds every endless animation at its start (the empty stage's grid, a halo's breath), so a record
 * reads them the same each run; `release` lets them run on from where they were.
 */
const holdEndless = (page: Page) =>
  page.evaluate(() => {
    const endless = document
      .getAnimations()
      .filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity);
    // A stack: a hold inside another keeps its own list, and gives back only its own.
    const w = window as Held;
    w.held = [...(w.held ?? []), endless.map((animation) => ({ animation, at: animation.currentTime }))];
    for (const a of endless) {
      a.pause();
      a.currentTime = 0;
    }
  });

/**
 * How long a hold waits for the page to paint it, at most (ms): a held page clock paints no frame, and a
 * busy machine can take a few hundred ms for one.
 */
const PAINT_WAIT_MS = 1_000;

/**
 * Waits until the held animations are on screen: an animation run off the main thread can still draw
 * a frame of its own after it's held, so two rendered frames. Counted by a ResizeObserver, which the
 * browser calls as it renders, held page clock or not (a held clock stops requestAnimationFrame): a
 * hidden box is watched (its first report), then grown (its second).
 */
const painted = (page: Page) =>
  Promise.race([
    page
      .evaluate(
        () =>
          new Promise<void>((done) => {
            const box = document.createElement("div");
            box.style.cssText = "position: fixed; left: 0; top: 0; width: 0; height: 0; visibility: hidden";
            let reports = 0;
            const watch = new ResizeObserver(() => {
              reports += 1;
              if (reports === 1) {
                box.style.width = "1px";
                return;
              }
              watch.disconnect();
              box.remove();
              done();
            });
            document.body.append(box);
            watch.observe(box);
          }),
      )
      .catch(() => undefined),
    page.waitForTimeout(PAINT_WAIT_MS),
  ]);

const release = async (page: Page) => {
  if (page.isClosed()) return; // the take closed it: nothing left to give back
  await page.evaluate(() => {
    for (const { animation, at } of (window as Held).held?.pop() ?? []) {
      animation.currentTime = at;
      animation.play();
    }
  });
};

/**
 * How many things are still on their way: finite animations running, and videos given a stream that
 * haven't drawn a frame with something in it yet (a preview that just came in shows black until
 * then). Read without waiting for a frame.
 */
const onTheirWay = (page: Page) =>
  page.evaluate(() => {
    const moving = document
      .getAnimations()
      .filter((a) => a.playState === "running" && Number.isFinite(Number(a.effect?.getComputedTiming().endTime)));
    // A stream's first frames can be black, before its source has drawn: a frame of nothing but black
    // counts as not drawn yet (every picture the app shows has some colour).
    const sample = document.createElement("canvas");
    sample.width = 16;
    sample.height = 9;
    const pen = sample.getContext("2d", { willReadFrequently: true });
    const blank = (v: HTMLVideoElement) => {
      if (!pen) return false;
      pen.drawImage(v, 0, 0, 16, 9);
      return pen.getImageData(0, 0, 16, 9).data.every((c, i) => i % 4 === 3 || c < 8);
    };
    const loading = [...document.querySelectorAll("video")].filter(
      (v) => (v.srcObject || v.currentSrc) && (v.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || blank(v)),
    );
    return [
      ...moving.map((a) => {
        const name =
          a instanceof CSSAnimation ? a.animationName : a instanceof CSSTransition ? a.transitionProperty : a.id;
        const at = a.effect instanceof KeyframeEffect ? a.effect.target : null;
        return `${name || "an animation"} still running on ${at?.outerHTML.slice(0, 120) ?? "the page"}`;
      }),
      ...loading.map(
        (v) => `a video ${v.readyState < 2 ? "with no frame yet" : "showing only black"}: ${v.outerHTML.slice(0, 120)}`,
      ),
    ];
  });

/**
 * Waits until nothing finite is moving and every video has a frame (reading the animations brings
 * the page's styles up to date, so one just starting counts).
 */
async function stillNow(page: Page): Promise<void> {
  let left: string[] = [];
  try {
    await expect.poll(async () => (left = await onTheirWay(page)).length, { timeout: QUIET_TIMEOUT_MS }).toBe(0);
  } catch {
    // Every picture the harness shows has some colour: a video that stays black is broken or off.
    throw new Error(`The page never came to rest: ${left.join("; ")}`);
  }
}

type Changes = { changes?: { count: number; last: string }; changeWatcher?: MutationObserver };

/** Starts counting the page's changes: what's added, removed or rewritten, but what runs on its own. */
const countChanges = (page: Page) =>
  page.evaluate((restless) => {
    const w = window as Changes;
    w.changeWatcher?.disconnect();
    const changes = { count: 0, last: "" };
    w.changes = changes;
    w.changeWatcher = new MutationObserver((records) => {
      // An attribute that ends a batch with the value it started with changed nothing (React writes
      // one and takes it away again on every render): only its value before the batch counts.
      const before: { at: Element; name: string; was: string | null }[] = [];
      for (const r of records) {
        const at = r.target instanceof Element ? r.target : r.target.parentElement;
        if (r.type !== "attributes") {
          changes.count += 1;
          changes.last = `${r.type} on ${at?.outerHTML.slice(0, 200)}`;
          continue;
        }
        const name = r.attributeName ?? "";
        if (restless.includes(name) || !at) continue;
        if (!before.some((b) => b.at === at && b.name === name)) before.push({ at, name, was: r.oldValue });
      }
      for (const { at, name, was } of before) {
        if (at.getAttribute(name) === was) continue;
        changes.count += 1;
        changes.last = `${name} on ${at.outerHTML.slice(0, 200)}`;
      }
    });
    w.changeWatcher.observe(document, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeOldValue: true,
    });
  }, RESTLESS);

const changesSoFar = (page: Page) => page.evaluate(() => (window as Changes).changes ?? { count: 0, last: "" });

/**
 * Waits until the page has gone QUIET_MS without a change, timed on the runner's own clock (the
 * page's may be held): a result the app shows after a short wait is in before the record.
 */
async function untilQuiet(page: Page): Promise<void> {
  await countChanges(page);
  let seen = 0;
  let since = Date.now();
  let last = "";
  const quietFor = async () => {
    const now = await changesSoFar(page);
    if (now.count !== seen) {
      seen = now.count;
      last = now.last;
      since = Date.now();
    }
    return Date.now() - since;
  };
  try {
    await expect.poll(quietFor, { intervals: [50], timeout: QUIET_TIMEOUT_MS }).toBeGreaterThanOrEqual(QUIET_MS);
  } catch {
    throw new Error(`The page never went ${QUIET_MS} ms without a change; the last: ${last}`);
  }
  await page.evaluate(() => (window as Changes).changeWatcher?.disconnect());
}

/** Takes `take` with the endless animations held at their start, then lets them run on. */
async function heldStill<T>(page: Page, take: () => Promise<T>): Promise<T> {
  await holdEndless(page);
  await painted(page);
  try {
    return await take();
  } finally {
    await release(page);
  }
}

/** Hushes the fake voices, or lets them speak again (hush.ts). */
const hush = async (page: Page, on: boolean) => {
  if (page.isClosed()) return;
  // Counted: a hush inside another (a record inside a case's own) lifts only when the outer one does.
  await page.evaluate((on) => {
    const w = window as { __xoveHush?: boolean; __xoveHushes?: number };
    w.__xoveHushes = Math.max(0, (w.__xoveHushes ?? 0) + (on ? 1 : -1));
    w.__xoveHush = w.__xoveHushes > 0;
  }, on);
};

/**
 * Hushes every voice and waits for its cue to go out and the page to go quiet (a sound already on its
 * way may light a cue once more): for a case that then holds the page's clock, as a cue lit when it's
 * held stays lit. A case's own hush lasts to its end: a record inside it doesn't lift it.
 */
export async function hushVoices(page: Page): Promise<void> {
  await hush(page, true);
  await expect(page.locator(TALKING)).toHaveCount(0, { timeout: SILENCE_WAIT_MS });
  await untilQuiet(page);
}

/**
 * Takes `take` (a record, a screenshot) at a still moment: with every voice hushed and its cue out,
 * once the page has gone quiet (no change for a while) and nothing finite is moving, with the endless
 * animations held at their start. Then the voices speak again. Everything waits on the real clock,
 * so nothing else on the page (the controls' fade) moves on faster than in a case with no voice.
 */
export async function atAStillMoment<T>(page: Page, take: () => Promise<T>): Promise<T> {
  try {
    await hushVoices(page);
    await stillNow(page);
    return await heldStill(page, take);
  } finally {
    await hush(page, false);
  }
}
