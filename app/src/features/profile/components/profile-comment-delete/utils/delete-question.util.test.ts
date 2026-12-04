import { expect, it } from "vitest";
import { deleteQuestion } from "./delete-question.util";

it("says the replies go with the comment", () => {
  expect(deleteQuestion(0)).toBe("It's gone for everyone, for good.");
  expect(deleteQuestion(1)).toBe("It's gone for everyone, for good, with its reply.");
  expect(deleteQuestion(3)).toBe("It's gone for everyone, for good, with its 3 replies.");
});
