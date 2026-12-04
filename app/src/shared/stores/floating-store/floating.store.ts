import { WARM_MS } from "@shared/constants/floating.constants";
import type { Floating } from "./types/floating.types";
import { belongsTo, buttonIn } from "./utils/floating.util";

/**
 * What floats over the app, and the rules between them: one thing on screen at a time. What's inside
 * another belongs to it. While anything floats, one listener takes a press outside and Escape, before
 * the page's own handlers.
 */
export class FloatingStore {
  private showing: Floating[] = [];
  private warmUntil = 0;

  /** Something starts floating: whatever it replaces closes first. */
  add(floating: Floating) {
    const replaced = (other: Floating) =>
      other !== floating && !belongsTo(floating, other) && (floating.kind === "opened" || other.kind !== "opened");
    this.closeWhere(replaced);
    if (!this.showing.includes(floating)) this.showing.push(floating);
    if (this.showing.length === 1) this.listen();
  }

  remove(floating: Floating) {
    const had = this.showing.length > 0;
    this.showing = this.showing.filter((f) => f !== floating);
    if (had && this.showing.length === 0) this.stopListening();
  }

  /** Whether a mouse rest may open something: never over what the person opened themselves. */
  canRest(anchor?: Element | null) {
    return !this.showing.some((f) => f.kind === "opened" && !(anchor && f.area()?.contains(anchor)));
  }

  /** About to open on a rest: what's on the pointer's way closes at once, without its grace. */
  clearForRest(keep?: () => void, anchor?: Element | null) {
    this.closeWhere((f) => f.kind !== "opened" && f.close !== keep && !(anchor && f.area()?.contains(anchor)));
  }

  /** A rest sent elsewhere (my button with the settings open) follows: what I opened closes first. */
  closeOpened() {
    this.closeWhere((f) => f.kind === "opened");
  }

  /** A screen opens over everything: whatever floated under it closes, so Escape is the screen's. */
  closeAll() {
    this.closeWhere(() => true);
  }

  /** Whether a tooltip just hid, so the next one shows at once. */
  isWarm() {
    return Date.now() < this.warmUntil;
  }

  /** A tooltip hid: the next along the row shows at once for a moment. */
  warmUp() {
    this.warmUntil = Date.now() + WARM_MS;
  }

  /** Only for tests: nothing floats, no tooltip just hid, and nothing is closed on the way. */
  reset() {
    this.warmUntil = 0;
    if (this.showing.length) this.stopListening();
    this.showing = [];
  }

  private closeWhere(test: (f: Floating) => boolean) {
    const closing = this.showing.filter(test);
    closing.forEach((f) => this.remove(f));
    closing.forEach((f) => f.close());
  }

  private readonly onPress = (e: Event) => {
    const target = e.target instanceof Node ? e.target : null;
    const hit = (f: Floating) => Boolean(f.area()?.contains(target) || f.anchor?.()?.contains(target));
    // A press in something that belongs to it (a popup drawn elsewhere, opened from its row) is inside it too.
    const inside = (f: Floating) => hit(f) || this.showing.some((g) => g !== f && belongsTo(g, f) && hit(g));
    this.closeWhere((f) => f.kind !== "tooltip" && !inside(f));
  };

  private readonly onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    // The innermost with a button to go back to: a slider inside a row closes with its row.
    const innermost = this.showing.filter((f) => f.kind !== "tooltip" && f.anchor?.()).at(-1);
    if (!innermost) return;
    e.preventDefault();
    e.stopPropagation();
    // Back to the button first: its focus could otherwise open it again.
    buttonIn(innermost.anchor?.())?.focus();
    this.closeWhere((f) => f === innermost);
  };

  private listen() {
    document.addEventListener("pointerdown", this.onPress, true);
    document.addEventListener("keydown", this.onKey, true);
  }

  private stopListening() {
    document.removeEventListener("pointerdown", this.onPress, true);
    document.removeEventListener("keydown", this.onKey, true);
  }
}

/** The app's one store of what floats. */
export const floatingStore = new FloatingStore();
