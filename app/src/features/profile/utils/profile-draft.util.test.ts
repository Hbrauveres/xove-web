import { describe, expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { draftOf, draftProblem, keptDraft, renameRefused } from "./profile-draft.util";

const mine = (left: number) => ({
  profile: aProfile({ name: "Veres" }),
  nameChangesLeft: left,
  nextNameChangeAt: null,
});

describe("the draft", () => {
  it("starts from the profile, an empty About as nothing written", () => {
    expect(draftOf(aProfile({ name: "Veres", about: null }))).toEqual({ name: "Veres", about: "", accounts: [] });
  });

  it("is sent tidied", () => {
    expect(keptDraft({ name: "  Ve  res ", about: " hi  \n there ", accounts: [] })).toEqual({
      name: "Ve res",
      about: "hi\nthere",
      accounts: [],
    });
  });

  it("can't rename past the limit, but keeps the same name and saves the rest", () => {
    expect(renameRefused({ name: "Veres the 4th", about: "", accounts: [] }, mine(0))).toBe(true);
    expect(renameRefused({ name: " Veres ", about: "", accounts: [] }, mine(0))).toBe(false);
    expect(renameRefused({ name: "Veres the 4th", about: "", accounts: [] }, mine(1))).toBe(false);
  });

  it("can't be saved with a rule broken", () => {
    expect(draftProblem({ name: "V", about: "", accounts: [] }, mine(3))).toBe(true);
    expect(draftProblem({ name: "Veres", about: "a".repeat(161), accounts: [] }, mine(3))).toBe(true);
    expect(draftProblem({ name: "Veres", about: "", accounts: [] }, mine(3))).toBe(false);
  });
});
