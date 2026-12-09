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
  const esc = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
  act(() => {
    document.body.dispatchEvent(esc);
  });
  document.removeEventListener("keydown", behind);
  expect(view.result.current.on).toBe(false);
  expect(reached).toBe(false);
  // Its default taken too: a modal dialog the profile is open in would close on it.
  expect(esc.defaultPrevented).toBe(true);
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

it("ends when the focus leaves the card, not when it moves inside it", () => {
  const { view, inside, card } = setUp();
  const other = document.createElement("button");
  card.append(other);
  const away = document.createElement("button");
  document.body.append(away);
  act(() => view.result.current.start());
  act(() => {
    inside.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: other }));
  });
  expect(view.result.current.on).toBe(true);
  act(() => {
    inside.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: away }));
  });
  expect(view.result.current.on).toBe(false);
});
