import type { KeyboardEvent } from "react";
import { expect, it, vi } from "vitest";
import { keepTabInside } from "./keep-tab-inside.util";

/** A window with two buttons, in the page, and a key pressed in it. */
function inWindow(key: string) {
  const root = document.createElement("div");
  root.innerHTML = "<button>Keep</button><button>Remove</button>";
  document.body.append(root);
  const [first, last] = [...root.querySelectorAll("button")];
  const press = { key, shiftKey: false, defaultPrevented: false, currentTarget: root, preventDefault: vi.fn() };
  return {
    first: first!,
    last: last!,
    press,
    fire: () => keepTabInside(press as unknown as KeyboardEvent<HTMLElement>),
  };
}

it("takes Tab from the last stop back to the first, instead of the browser", () => {
  const { first, last, press, fire } = inWindow("Tab");
  last.focus();
  fire();
  expect(first).toHaveFocus();
  expect(press.preventDefault).toHaveBeenCalled();
});

it("takes Shift+Tab from the first stop to the last", () => {
  const { first, last, press, fire } = inWindow("Tab");
  press.shiftKey = true;
  first.focus();
  fire();
  expect(last).toHaveFocus();
});

it("leaves a Tab a window inside already took", () => {
  const { first, last, press, fire } = inWindow("Tab");
  press.defaultPrevented = true;
  last.focus();
  fire();
  expect(last).toHaveFocus();
  expect(first).not.toHaveFocus();
});

it("leaves other keys, and Tab inside, to the browser", () => {
  const tab = inWindow("Tab");
  tab.first.focus();
  tab.fire();
  expect(tab.first).toHaveFocus();
  const enter = inWindow("Enter");
  enter.last.focus();
  enter.fire();
  expect(enter.last).toHaveFocus();
  expect(tab.press.preventDefault).not.toHaveBeenCalled();
  expect(enter.press.preventDefault).not.toHaveBeenCalled();
});
