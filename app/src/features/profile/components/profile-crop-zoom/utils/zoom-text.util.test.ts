import { expect, it } from "vitest";
import { zoomText } from "./zoom-text.util";

it("shows the zoom in whole hundredths", () => {
  expect(zoomText(1)).toBe("100%");
  expect(zoomText(1.404)).toBe("140%");
});
