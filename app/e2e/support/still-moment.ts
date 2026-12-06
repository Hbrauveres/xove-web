// The moment a record is taken: the same on every run. What moves on its own (an endless animation,
// a voice's cue) is caught at a different point each time, so a record of it can't be compared.
import { expect, type Page } from "@playwright/test";
import { holdClock, releaseClock, runTimers } from "./timing.ts";

/** What a voice lights while it sounds: a button's cue, a face's ring. */
const TALKING = '[data-cue="talking"], [data-talking]';
/** How much of the page's time a record moves on to find every voice silent (ms): they pause within it. */
const SILENCE_WAIT_MS = 20_000;
/** Each jump of the held clock while it looks for a silence (ms): under the voices' own beats. */
const SILENCE_STEP_MS = 40;

type Held = { held?: { animation: Animation; at: CSSNumberish | null }[] };

/**
 * Holds every endless animation at its start (the empty stage's grid, a halo's breath), so a record
 * reads them the same each run; `release` lets them run on from where they were.
 */
const holdEndless = (page: Page) =>
  page.evaluate(() => {
    const endless = document
      .getAnimations()
      .filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity);
    (window as Held).held = endless.map((animation) => ({ animation, at: animation.currentTime }));
    for (const a of endless) {
      a.pause();
      a.currentTime = 0;
    }
  });

const release = (page: Page) =>
  page.evaluate(() => {
    for (const { animation, at } of (window as Held).held ?? []) {
      animation.currentTime = at;
      animation.play();
    }
    (window as Held).held = [];
  });

/**
 * How many things are still on their way: finite animations running, and videos given a stream that
 * haven't drawn a frame with something in it yet (a preview that just came in shows black until then). Read without
 * waiting for a frame.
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
    return moving.length + loading.length;
  });

/**
 * Waits until nothing finite is moving and every video has a frame, without waiting for a frame: it
 * works on a held clock too (reading the animations brings the page's styles up to date, so one just
 * starting counts).
 */
const stillNow = (page: Page) => expect.poll(() => onTheirWay(page), { timeout: SILENCE_WAIT_MS }).toBe(0);

type Watched = { stirred?: boolean; watcher?: MutationObserver };

/** Starts noting whether any voice's cue is lit, or lights or goes out, from now. */
const watchVoices = (page: Page) =>
  page.evaluate((talking) => {
    const w = window as Watched;
    w.watcher?.disconnect();
    w.stirred = document.querySelector(talking) !== null;
    w.watcher = new MutationObserver(() => (w.stirred = true));
    w.watcher.observe(document.body, { subtree: true, attributeFilter: ["data-cue", "data-talking"] });
  }, TALKING);

/** Whether a voice's cue was lit, or changed, since `watchVoices`; it stops noting. */
const voicesStirred = (page: Page) =>
  page.evaluate(() => {
    const w = window as Watched;
    w.watcher?.disconnect();
    return w.stirred === true;
  });

/** Takes `take` with the endless animations held at their start, then lets them run on. */
async function heldStill<T>(page: Page, take: () => Promise<T>): Promise<T> {
  await holdEndless(page);
  try {
    return await take();
  } finally {
    await release(page);
  }
}

/** Lets the page draw what the last timers changed: React renders in a message task, not a timer. */
const drawn = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => {
        const channel = new MessageChannel();
        channel.port1.onmessage = () => done();
        channel.port2.postMessage(0);
      }),
  );

/**
 * Takes `take` (a record, a screenshot) at a still moment: once nothing finite is moving, with the
 * endless animations held at their start, and in a silence of every voice. Voices talk in short
 * phrases on rhythms of their own, so two may never be silent together on the real clock; but they
 * and the gate that lights the cue all run on the page's timers. So the page's clock is held and
 * moved on in small jumps until every voice is silent and its cue out, the cue's fade is waited out
 * on the real clock, the record is taken, and the clock is let go.
 */
export async function atAStillMoment<T>(page: Page, take: () => Promise<T>): Promise<T> {
  const talking = page.locator(TALKING);
  // Most pages have no voice: taken at once, and kept if no cue was lit or changed while it was taken.
  await watchVoices(page);
  await stillNow(page);
  const taken = await heldStill(page, take);
  if (!(await voicesStirred(page))) return taken;
  await holdClock(page);
  try {
    for (let held = 0; (await talking.count()) > 0; held += SILENCE_STEP_MS) {
      if (held > SILENCE_WAIT_MS)
        throw new Error(`No silence of every voice in ${SILENCE_WAIT_MS} ms of the page's time`);
      await runTimers(page, SILENCE_STEP_MS);
      await drawn(page);
    }
    await stillNow(page);
    return await heldStill(page, take);
  } finally {
    await releaseClock(page);
  }
}
