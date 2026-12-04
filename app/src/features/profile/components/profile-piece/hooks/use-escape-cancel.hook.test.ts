import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useEscapeCancel } from "./use-escape-cancel.hook";

const press = (target: HTMLElement, key: string) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
};

it("while open, Esc cancels and stops there; other keys pass", () => {
  const box = document.createElement("div");
  document.body.append(box);
  const outer = vi.fn();
  document.addEventListener("keydown", outer);
  const onCancel = vi.fn();
  renderHook(() => useEscapeCancel({ current: box }, true, onCancel));

  const escape = press(box, "Escape");
  press(box, "a");

  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(escape.defaultPrevented).toBe(true);
  expect(outer).toHaveBeenCalledTimes(1);
  document.removeEventListener("keydown", outer);
  box.remove();
});

it("while closed, Esc does nothing", () => {
  const box = document.createElement("div");
  const onCancel = vi.fn();
  renderHook(() => useEscapeCancel({ current: box }, false, onCancel));
  press(box, "Escape");
  expect(onCancel).not.toHaveBeenCalled();
});
