import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useEscapeCancel } from "./use-escape-cancel.hook";

const press = (target: HTMLElement, key: string) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
};

it("while open, Esc cancels and stops there; other keys pass", () => {
  const around = document.createElement("div");
  const box = around.appendChild(document.createElement("div"));
  const outer = vi.fn();
  around.addEventListener("keydown", outer);
  const onCancel = vi.fn();
  renderHook(() => useEscapeCancel({ current: box }, true, onCancel));

  const escape = press(box, "Escape");
  press(box, "a");

  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(escape.defaultPrevented).toBe(true);
  expect(outer).toHaveBeenCalledTimes(1);
});

it("while closed, Esc does nothing", () => {
  const box = document.createElement("div");
  const onCancel = vi.fn();
  renderHook(() => useEscapeCancel({ current: box }, false, onCancel));
  press(box, "Escape");
  expect(onCancel).not.toHaveBeenCalled();
});
