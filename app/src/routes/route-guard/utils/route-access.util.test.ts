import { describe, expect, it } from "vitest";
import { aUser } from "../../../testing/fakes/api.fake";
import type { AuthState } from "../../../shared/stores/auth-store";
import { routeAccess } from "./route-access.util";

const signedIn = (overrides: Parameters<typeof aUser>[0] = {}): AuthState => ({
  status: "signedIn",
  me: aUser(overrides),
});

describe("which page a person may open", () => {
  it("waits while the API hasn't said who is signed in, whatever the page", () => {
    for (const rule of ["member", "admin", "non-member", "signed-out"] as const) {
      expect(routeAccess(rule, { status: "loading" })).toEqual({ kind: "loading" });
    }
  });

  it("says it can't tell who's signed in, whatever the page, when the API is out of reach or failed", () => {
    const states: AuthState[] = [
      { status: "unreachable", nextTryAt: 2_000 },
      { status: "unreachable", nextTryAt: null },
      { status: "failed", busy: false },
    ];
    for (const state of states)
      for (const rule of ["member", "admin", "non-member", "signed-out"] as const)
        expect(routeAccess(rule, state)).toEqual({ kind: "cantReach", state });
  });

  it("sends signed-out people home from every signed-in page, and shows them the home page", () => {
    for (const rule of ["member", "admin", "non-member", "confirm"] as const) {
      expect(routeAccess(rule, { status: "signedOut" })).toEqual({ kind: "redirect", to: "/" });
    }
    expect(routeAccess("signed-out", { status: "signedOut" })).toEqual({ kind: "show" });
  });

  it("keeps the room for members, and sends anyone else to request access", () => {
    expect(routeAccess("member", signedIn({ status: "MEMBER" }))).toEqual({ kind: "show" });
    for (const status of ["NONE", "PENDING", "DECLINED"] as const) {
      expect(routeAccess("member", signedIn({ status }))).toEqual({ kind: "redirect", to: "/request-access" });
    }
  });

  it("keeps the admin page for admins, and sends others where they belong", () => {
    expect(routeAccess("admin", signedIn({ status: "MEMBER", admin: true }))).toEqual({ kind: "show" });
    expect(routeAccess("admin", signedIn({ status: "NONE", admin: true }))).toEqual({ kind: "show" });
    expect(routeAccess("admin", signedIn({ status: "MEMBER", admin: false }))).toEqual({
      kind: "redirect",
      to: "/room",
    });
    expect(routeAccess("admin", signedIn({ status: "PENDING", admin: false }))).toEqual({
      kind: "redirect",
      to: "/request-access",
    });
  });

  it("keeps request access for people who aren't members, and sends members to the room", () => {
    for (const status of ["NONE", "PENDING", "DECLINED"] as const) {
      expect(routeAccess("non-member", signedIn({ status }))).toEqual({ kind: "show" });
    }
    expect(routeAccess("non-member", signedIn({ status: "MEMBER" }))).toEqual({ kind: "redirect", to: "/room" });
  });

  it("sends signed-in people from the home page to where they belong, an admin to the room", () => {
    expect(routeAccess("signed-out", signedIn({ status: "MEMBER" }))).toEqual({ kind: "redirect", to: "/room" });
    expect(routeAccess("signed-out", signedIn({ status: "NONE", admin: true }))).toEqual({
      kind: "redirect",
      to: "/room",
    });
    expect(routeAccess("signed-out", signedIn({ status: "NONE" }))).toEqual({
      kind: "redirect",
      to: "/request-access",
    });
  });

  it('asks "Is this you?" first, whichever page was opened, and shows it only when asked', () => {
    for (const rule of ["member", "admin", "non-member", "signed-out"] as const)
      expect(routeAccess(rule, signedIn({ status: "MEMBER", admin: true, confirm: true }))).toEqual({
        kind: "redirect",
        to: "/is-this-you",
      });
    expect(routeAccess("confirm", signedIn({ confirm: true }))).toEqual({ kind: "show" });
  });

  it('sends a member with "Set up your profile" to do there first, whichever page was opened, after "Is this you?"', () => {
    for (const rule of ["member", "admin", "non-member", "signed-out", "confirm"] as const)
      expect(routeAccess(rule, signedIn({ status: "MEMBER", admin: true, setUp: true }))).toEqual({
        kind: "redirect",
        to: "/set-up",
      });
    expect(routeAccess("set-up", signedIn({ status: "MEMBER", setUp: true }))).toEqual({ kind: "show" });
    expect(routeAccess("member", signedIn({ status: "MEMBER", setUp: true, confirm: true }))).toEqual({
      kind: "redirect",
      to: "/is-this-you",
    });
  });

  it('sends anyone without "Set up your profile" to do from it where they belong', () => {
    expect(routeAccess("set-up", signedIn({ status: "MEMBER" }))).toEqual({ kind: "redirect", to: "/room" });
    expect(routeAccess("set-up", signedIn({ status: "PENDING", setUp: true }))).toEqual({
      kind: "redirect",
      to: "/request-access",
    });
    expect(routeAccess("set-up", { status: "signedOut" })).toEqual({ kind: "redirect", to: "/" });
  });

  it('sends someone not asked from "Is this you?" where they belong', () => {
    expect(routeAccess("confirm", signedIn({ status: "MEMBER" }))).toEqual({ kind: "redirect", to: "/room" });
    expect(routeAccess("confirm", signedIn({ status: "NONE" }))).toEqual({
      kind: "redirect",
      to: "/request-access",
    });
  });
});
