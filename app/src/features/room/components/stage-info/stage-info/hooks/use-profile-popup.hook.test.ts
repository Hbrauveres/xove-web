import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useProfilePopup } from "./use-profile-popup.hook";

it("opens one profile from what was pressed, on its side, and closes it", () => {
  const { result } = renderHook(() => useProfilePopup("below"));
  const row = document.createElement("button");

  act(() => result.current.open("K7Q4M2XP", row));
  expect(result.current.opened).toEqual({ code: "K7Q4M2XP", anchor: row, side: "below" });

  act(() => result.current.close());
  expect(result.current.opened).toBeNull();
});

it("lines up with the element it's given, whatever was pressed, giving the keyboard back to what was", () => {
  const info = document.createElement("div");
  const { result } = renderHook(() => useProfilePopup("above", { current: info }));
  const face = document.createElement("button");

  act(() => result.current.open("K7Q4M2XP", face));

  expect(result.current.opened).toEqual({ code: "K7Q4M2XP", anchor: face, side: "above", lineUp: info });
});
