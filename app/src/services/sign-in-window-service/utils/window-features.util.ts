import { CENTRED, WINDOW_SIZE } from "../constants/sign-in-window.constants";
import type { SignInAnswer, WindowFrame } from "../types/sign-in-window.types";

/** `window.open`'s features for Google's window: a popup of its size, centred over `frame`. */
export function windowFeatures(frame: WindowFrame): string {
  const { width, height } = WINDOW_SIZE;
  const left = Math.max(0, Math.round(frame.left + (frame.width - width) * CENTRED));
  const top = Math.max(0, Math.round(frame.top + (frame.height - height) * CENTRED));
  return `popup,width=${width},height=${height},left=${left},top=${top}`;
}

/** A message from the channel, if it is an answer; anything else is ignored. */
export function answerFrom(data: unknown): SignInAnswer | null {
  if (typeof data !== "object" || data === null || !("kind" in data)) return null;
  if (data.kind === "done") return { kind: "done" };
  if (data.kind === "failed" && "error" in data && typeof data.error === "string")
    return { kind: "failed", error: data.error };
  return null;
}

/** Whether a window found by name is a new blank one of ours (nothing had the name any more), not Google's. */
export function isNewBlank(found: Window): boolean {
  try {
    return found.location.href === "about:blank";
  } catch {
    return false;
  }
}
