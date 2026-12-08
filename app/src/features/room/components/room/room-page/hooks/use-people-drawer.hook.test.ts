import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { usePeopleDrawer } from "./use-people-drawer.hook";

function setup() {
  const button = document.body.appendChild(document.createElement("button"));
  const hook = renderHook(() => usePeopleDrawer());
  hook.result.current.button.current = button;
  return { hook, button };
}

describe("whether the people drawer is open", () => {
  it("starts folded, and the people button opens and folds it", () => {
    const { hook } = setup();
    expect(hook.result.current.open).toBe(false);
    act(() => hook.result.current.toggle());
    expect(hook.result.current.open).toBe(true);
    act(() => hook.result.current.toggle());
    expect(hook.result.current.open).toBe(false);
  });

  it("folds from inside back into the people button, the keyboard with it", () => {
    const { hook, button } = setup();
    act(() => hook.result.current.toggle());
    act(() => hook.result.current.fold());
    expect(hook.result.current.open).toBe(false);
    expect(button).toHaveFocus();
  });
});
