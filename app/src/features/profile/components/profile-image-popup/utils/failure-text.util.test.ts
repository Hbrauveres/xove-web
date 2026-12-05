import { expect, it } from "vitest";
import { IMAGE_FAILED } from "../../../constants/profile-words.constants";
import { failureText } from "./failure-text.util";

it("says the failure's own words, or the general one", () => {
  expect(failureText(new Error("Over 5 MB."))).toBe("Over 5 MB.");
  expect(failureText(new Error(""))).toBe(IMAGE_FAILED);
  expect(failureText("odd")).toBe(IMAGE_FAILED);
});
