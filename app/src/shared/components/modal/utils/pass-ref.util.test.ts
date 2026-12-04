import { createRef } from "react";
import { expect, it, vi } from "vitest";
import { passRef } from "./pass-ref.util";

it("hands the element to a function ref or an object ref, and to no ref quietly", () => {
  const call = vi.fn();
  const box = createRef<string>();

  passRef(call, "dialog");
  passRef(box, "dialog");
  passRef(undefined, "dialog");

  expect(call).toHaveBeenCalledWith("dialog");
  expect(box.current).toBe("dialog");
});
