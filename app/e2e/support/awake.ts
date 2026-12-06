// The stage's controls fade 2.5 s after the pointer stops, on the page's clock. Waiting for a still
// page around an action can outlast that on a slow machine: a record would catch them fading, or the
// action would begin with them gone (a click on a faded button never lands). So while a record waits,
// the controls shown when it began are kept awake, as a hand resting on the mouse would: every second
// a pointer move where the pointer already is (watchPointer, on every page), to the element under it;
// and once more as the wait ends, so what comes next has their whole wait. Between the waits (the
// action) nothing is sent: a fade there is seen.
import type { Page } from "@playwright/test";

const CHROME = "[data-chrome]";

/** How often a pointer move is sent while the controls are kept awake (ms): well inside their 2.5 s. */
const NUDGE_EVERY_MS = 1_000;

interface Holding {
  timer: ReturnType<typeof setInterval>;
  stages: Element[];
}

type Watched = typeof globalThis & { __xovePointer?: { x: number; y: number }; __xoveAwake?: Holding };

/** In the page, from its start: remembers where the real pointer last moved. */
function watchPointer(): void {
  addEventListener(
    "pointermove",
    (e) => {
      if (e.isTrusted) (globalThis as Watched).__xovePointer = { x: e.clientX, y: e.clientY };
    },
    { capture: true },
  );
}

/** In the page: a pointer move where the pointer is, to what's under it (else the stage, at its centre). */
export function nudge(stage: Element): void {
  const at = (globalThis as Watched).__xovePointer;
  const box = stage.getBoundingClientRect();
  const x = at?.x ?? box.x + box.width / 2;
  const y = at?.y ?? box.y + box.height / 2;
  const under = (at && document.elementFromPoint(x, y)) || stage;
  under.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, composed: true, clientX: x, clientY: y }));
}

/** In the page: keeps the shown controls among `els` awake, until `letGo`. */
export function holdAwake(els: Element[], every: number): void {
  const w = globalThis as Watched & { __xoveNudge?: (stage: Element) => void };
  const stages = els.filter((el) => el.getAttribute("data-chrome") === "shown");
  if (w.__xoveAwake) clearInterval(w.__xoveAwake.timer);
  w.__xoveAwake = { timer: setInterval(() => stages.forEach((s) => w.__xoveNudge!(s)), every), stages };
}

/** In the page: stops keeping them awake, with one last move; false when one of them faded anyway. */
export function letGo(): boolean {
  const w = globalThis as Watched & { __xoveNudge?: (stage: Element) => void };
  const holding = w.__xoveAwake;
  if (!holding) return true;
  clearInterval(holding.timer);
  delete w.__xoveAwake;
  let held = true;
  for (const stage of holding.stages) {
    if (stage.getAttribute("data-chrome") !== "shown") held = false;
    else w.__xoveNudge!(stage);
  }
  return held;
}

/** The script every page starts with: the pointer's watch and the nudge the holds send. */
export const awakeScript = (): string =>
  `(${watchPointer.toString()})(); globalThis.__xoveNudge = ${nudge.toString()};`;

/** Runs `wait` with the shown controls kept awake. */
export async function awakeThrough<T>(page: Page, wait: () => Promise<T>): Promise<T> {
  await page.locator(CHROME).evaluateAll(holdAwake, NUDGE_EVERY_MS);
  try {
    return await wait();
  } finally {
    if (!page.isClosed()) await page.evaluate(letGo).catch(() => undefined);
  }
}
