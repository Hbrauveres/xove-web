import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useProfilePopup } from "./use-profile-popup.hook";

it("opens one profile from what was pressed, on its side, and closes it", () => {
  const { result } = renderHook(() => useProfilePopup("beside"));
  const row = document.createElement("button");

  act(() => result.current.open("K7Q4M2XP", row));
  expect(result.current.opened).toEqual({ code: "K7Q4M2XP", anchor: row, side: "beside" });

  act(() => result.current.close());
  expect(result.current.opened).toBeNull();
});
