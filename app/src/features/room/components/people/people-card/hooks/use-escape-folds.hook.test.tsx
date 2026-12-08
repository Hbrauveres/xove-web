import { renderHook } from "@testing-library/react";
import { expect, it, onTestFinished, vi } from "vitest";
import { useEscapeFolds } from "./use-escape-folds.hook";

/** A card in a drawer that hears what's left of each key. */
function aCard() {
  const drawer = document.body.appendChild(document.createElement("aside"));
  const card = drawer.appendChild(document.createElement("section"));
  onTestFinished(() => drawer.remove());
  const heard = vi.fn();
  drawer.addEventListener("keydown", heard);
  return { card: { current: card }, heard };
}

const press = (el: HTMLElement, key: string) => el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

it("folds the card on Escape, which goes no further", () => {
  const { card, heard } = aCard();
  const onFold = vi.fn();
  renderHook(() => useEscapeFolds(card, onFold));
  press(card.current, "Escape");
  expect(onFold).toHaveBeenCalledTimes(1);
  expect(heard).not.toHaveBeenCalled();
});

it("lets every other key on, and listens no more once gone", () => {
  const { card, heard } = aCard();
  const onFold = vi.fn();
  const { unmount } = renderHook(() => useEscapeFolds(card, onFold));
  press(card.current, "Enter");
  expect(heard).toHaveBeenCalledTimes(1);
  unmount();
  press(card.current, "Escape");
  expect(onFold).not.toHaveBeenCalled();
});
