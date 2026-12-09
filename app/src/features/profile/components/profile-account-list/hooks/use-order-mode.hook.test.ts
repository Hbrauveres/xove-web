import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useOrderMode } from "./use-order-mode.hook";

const setUp = () => {
  const card = document.createElement("section");
  const inside = document.createElement("button");
  card.append(inside);
  document.body.append(card);
  const view = renderHook(() => useOrderMode({ current: card }));
  return { view, inside, card };
};

it("is off until started, and Done ends it", () => {
  const { view } = setUp();
  expect(view.result.current.on).toBe(false);
  act(() => view.result.current.start());
  expect(view.result.current.on).toBe(true);
  act(() => view.result.current.end());
  expect(view.result.current.on).toBe(false);
});

it("ends on Esc, taking it so nothing behind closes too", () => {
  const { view } = setUp();
  act(() => view.result.current.start());
  let reached = false;
  const behind = () => (reached = true);
  document.addEventListener("keydown", behind);
  act(() => {
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  document.removeEventListener("keydown", behind);
  expect(view.result.current.on).toBe(false);
  expect(reached).toBe(false);
});

it("ends on a press outside the card, not inside it", () => {
  const { view, inside } = setUp();
  act(() => view.result.current.start());
  act(() => {
    inside.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  });
  expect(view.result.current.on).toBe(true);
  act(() => {
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  });
  expect(view.result.current.on).toBe(false);
});
