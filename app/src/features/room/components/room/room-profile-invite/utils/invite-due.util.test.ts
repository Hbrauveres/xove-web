import { describe, expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { inviteDue } from "./invite-due.util";

const CUTOFF = "2026-12-10";
/** A member from before profiles, with nothing of their own. */
const old = () => aProfile({ joined: "2024-01-15" });

describe("who's invited to set up their profile", () => {
  it("a member from before the cutoff with nothing of their own, who hasn't answered here", () => {
    expect(inviteDue(old(), false, CUTOFF)).toBe(true);
    // An about of only spaces is still empty.
    expect(inviteDue({ ...old(), about: "   " }, false, CUTOFF)).toBe(true);
  });

  it("F-profile-invite.4 nobody else is invited", () => {
    // Joined on the cutoff day or after, or a join day the API doesn't send.
    expect(inviteDue(aProfile({ joined: CUTOFF }), false, CUTOFF)).toBe(false);
    expect(inviteDue(aProfile({ joined: "2027-01-02" }), false, CUTOFF)).toBe(false);
    expect(inviteDue(aProfile(), false, CUTOFF)).toBe(false);
    // Anything of their own.
    const colours = { type: "spots" as const, colours: [{ colour: "#ef4b4b", strength: 60, x: 20, y: 30 }] };
    const account = { network: "STEAM" as const, handle: "rique", url: null };
    expect(inviteDue({ ...old(), picture: "/img/p/1" }, false, CUTOFF)).toBe(false);
    expect(inviteDue({ ...old(), banner: "/img/b/1" }, false, CUTOFF)).toBe(false);
    expect(inviteDue({ ...old(), bannerColours: colours }, false, CUTOFF)).toBe(false);
    expect(inviteDue({ ...old(), about: "Friday games." }, false, CUTOFF)).toBe(false);
    expect(inviteDue({ ...old(), accounts: [account] }, false, CUTOFF)).toBe(false);
    // Answered in this browser.
    expect(inviteDue(old(), true, CUTOFF)).toBe(false);
  });
});
