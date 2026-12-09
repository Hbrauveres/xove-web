import { expect, it } from "vitest";
import { squareOf } from "./square-of.util";

it("gives a size in rem, so the face grows with the room", () => {
  expect(squareOf(36)).toEqual({ width: "2.25rem", height: "2.25rem" });
});

it("sets nothing without a size, leaving it to the CSS", () => {
  expect(squareOf(undefined)).toEqual({});
});
