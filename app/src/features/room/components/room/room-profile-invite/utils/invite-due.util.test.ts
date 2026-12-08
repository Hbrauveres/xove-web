import { describe, expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { inviteDue } from "./invite-due.util";

const CUTOFF = "2026-12-10";
/** A member from before profiles, with nothing of their own. */
const old = () => aProfile({ joined: "2024-01-15" });
const notAnswered = false;

describe("who's invited to set up their profile", () => {
  it("F-profile-invite.4 a member from before the cutoff with nothing of their own is invited", () => {
    expect(inviteDue(old(), notAnswered, CUTOFF)).toBe(true);
  });

  it("F-profile-invite.4 not someone who joined on the cutoff day or after", () => {
    expect(inviteDue(aProfile({ joined: CUTOFF }), notAnswered, CUTOFF)).toBe(false);
    expect(inviteDue(aProfile({ joined: "2027-01-02" }), notAnswered, CUTOFF)).toBe(false);
  });

  it("F-profile-invite.4 not someone whose join day the API doesn't send", () => {
    expect(inviteDue(aProfile(), notAnswered, CUTOFF)).toBe(false);
  });

  it.each([
    ["a picture", { picture: "/img/p/1" }],
    ["a banner image", { banner: "/img/b/1" }],
    [
      "banner colours",
      { bannerColours: { type: "spots" as const, colours: [{ colour: "#ef4b4b", strength: 60, x: 20, y: 30 }] } },
    ],
    ["an about", { about: "Friday games." }],
    ["a place to find them", { accounts: [{ network: "STEAM" as const, handle: "rique", url: null }] }],
  ])("F-profile-invite.4 not someone with %s", (_, part) => {
    expect(inviteDue({ ...old(), ...part }, notAnswered, CUTOFF)).toBe(false);
  });

  it("an about of only spaces is still empty", () => {
    expect(inviteDue({ ...old(), about: "   " }, notAnswered, CUTOFF)).toBe(true);
  });

  it("F-profile-invite.4 not once this browser answered", () => {
    expect(inviteDue(old(), true, CUTOFF)).toBe(false);
  });
});
