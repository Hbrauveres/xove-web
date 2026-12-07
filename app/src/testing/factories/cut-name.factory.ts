import { act, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import { TIP_REST_MS } from "@shared/constants/floating.constants";

/** The longest a name can be (32 characters): cut in every capped place. */
export const LONG_NAME = "Maria Eduarda Albuquerque Santos";

/** Lays `el` out as the browser would for a cut text (jsdom lays nothing out): it needs more room than it has. */
export function laidOutCut(el: Element) {
  Object.defineProperty(el, "scrollWidth", { configurable: true, value: 300 });
  Object.defineProperty(el, "clientWidth", { configurable: true, value: 160 });
}

/** The mouse rests on `el` until a tooltip would show (fake timers on). */
export function restOn(el: Element) {
  fireEvent.pointerEnter(el, { pointerType: "mouse" });
  act(() => vi.advanceTimersByTime(TIP_REST_MS));
}

/** The tooltip showing now, if any. */
export const tipShown = () => document.querySelector('[role="tooltip"][data-shown]');

/** A name as shown, not its tooltip's copy. */
export const IN_PAGE = { ignore: '[role="tooltip"]' };
