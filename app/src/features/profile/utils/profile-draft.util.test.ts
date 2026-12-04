import { describe, expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import {
  draftOf,
  draftProblem,
  keptDraft,
  pieceProblem,
  renameRefused,
  shownText,
  tidyPiece,
  withChange,
} from "./profile-draft.util";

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

describe("one piece at a time", () => {
  const account = { network: "STEAM", handle: "veres", url: null } as const;
  const kept = {
    profile: aProfile({ name: "Veres", about: "Friday games.", accounts: [account] }),
    nameChangesLeft: 3,
    nextNameChangeAt: null,
  };

  it("sends the profile as it is, with only that piece changed and tidied", () => {
    expect(withChange(kept, { about: "  Always.  " })).toEqual({
      name: "Veres",
      about: "Always.",
      accounts: [account],
    });
    expect(withChange(kept, { accounts: [] })).toEqual({ name: "Veres", about: "Friday games.", accounts: [] });
  });

  it("stops a piece's tick only on its own rule", () => {
    expect(pieceProblem("about", "a".repeat(161), kept)).toBe(true);
    expect(pieceProblem("about", "Always.", kept)).toBe(false);
    expect(pieceProblem("name", "V", kept)).toBe(true);
    expect(pieceProblem("name", "Veres the 2nd", mine(0))).toBe(true);
    expect(pieceProblem("name", "Veres", mine(0))).toBe(false);
  });

  it("starts from the text as it shows, and compares it as it's kept", () => {
    expect(shownText(mine(3), "about")).toBe("");
    expect(shownText(kept, "about")).toBe("Friday games.");
    expect(tidyPiece("name", "  Ve  res ")).toBe("Ve res");
    expect(tidyPiece("about", " hi  \n there ")).toBe("hi\nthere");
  });
});
