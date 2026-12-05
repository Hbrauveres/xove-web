import { expect, it } from "vitest";
import { piecesAsShown } from "./pieces-as-shown.util";

it("shows the name, About and accounts as they are, with no image buttons", () => {
  const pieces = piecesAsShown("the accounts");

  expect(pieces.name("Marina")).toBe("Marina");
  expect(pieces.about("Hi.")).toBe("Hi.");
  expect(pieces).toMatchObject({ accounts: "the accounts", picture: null, banner: null });
});
