import { describe, expect, it } from "vitest";
import {
  ABOUT_LONG,
  HANDLE_NEEDED,
  LINK_HTTPS,
  NAME_ANGLES,
  NAME_LENGTH,
  NAME_UNSEEN,
} from "../constants/profile-words.constants";
import {
  aboutProblem,
  handleProblem,
  linkProblem,
  nameProblem,
  seenLength,
  tidyAbout,
  tidyLine,
} from "./name-check.util";

describe("a name", () => {
  it("takes any language, punctuation and emoji, from 2 to 32 characters as seen", () => {
    expect(nameProblem("Zé")).toBeNull();
    expect(nameProblem("Мария 🎮")).toBeNull();
    expect(nameProblem("👩‍💻👩‍💻")).toBeNull();
    expect(nameProblem("V")).toBe(NAME_LENGTH);
    expect(nameProblem("a".repeat(33))).toBe(NAME_LENGTH);
  });

  it("counts after tidying: spaces made one, trimmed", () => {
    expect(tidyLine("  Ana   Lu  ")).toBe("Ana Lu");
    expect(nameProblem("  A  ")).toBe(NAME_LENGTH);
  });

  it("refuses < >, invisible and direction-changing characters", () => {
    expect(nameProblem("<b>Ana")).toBe(NAME_ANGLES);
    expect(nameProblem("Ana\u202Emoc")).toBe(NAME_UNSEEN);
    expect(nameProblem("Ana\u200B")).toBe(NAME_UNSEEN);
    expect(nameProblem("ㅤㅤ")).toBe(NAME_UNSEEN);
  });

  it("counts an emoji as one", () => {
    expect(seenLength("👩‍💻a")).toBe(2);
  });
});

describe("an About", () => {
  it("may be empty, keeps line breaks, and holds 160 characters", () => {
    expect(aboutProblem("")).toBeNull();
    expect(aboutProblem("Line one\nline two")).toBeNull();
    expect(tidyAbout(" a  \n  b ")).toBe("a\nb");
    expect(aboutProblem("a".repeat(161))).toBe(ABOUT_LONG);
  });
});

describe("an account", () => {
  it("needs a name there", () => {
    expect(handleProblem("veres")).toBeNull();
    expect(handleProblem("  ")).not.toBeNull();
  });

  it("takes only an https link, or none", () => {
    expect(linkProblem("")).toBeNull();
    expect(linkProblem("https://twitch.tv/veres")).toBeNull();
    expect(linkProblem("http://twitch.tv/veres")).toBe(LINK_HTTPS);
    expect(linkProblem("javascript:alert(1)")).toBe(LINK_HTTPS);
    expect(linkProblem("twitch.tv/veres")).toBe(LINK_HTTPS);
  });
});

it("refuses what the API can't keep, even under the character limit", () => {
  // 2 characters to the eye, each with 100 accent marks: past the 4 code points a character may take.
  const heavy = `a${"\u0301".repeat(100)}`.repeat(2);
  expect(nameProblem(heavy)).toBe(NAME_LENGTH);
  expect(aboutProblem(heavy.repeat(4))).toBe(ABOUT_LONG);
  expect(handleProblem(heavy.repeat(2))).toBe(HANDLE_NEEDED);
  expect(nameProblem("👩\u200D💻".repeat(32))).toBeNull();
});
