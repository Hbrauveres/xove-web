import { expect, it } from "vitest";
import { headingMarks } from "./heading-marks.util";

it("marks only what's on, so a plain heading carries no mark", () => {
  expect(headingMarks(true, undefined)).toEqual({ "data-on-cover": true, "data-centred": undefined });
  expect(headingMarks(false, true)).toEqual({ "data-on-cover": undefined, "data-centred": true });
});
