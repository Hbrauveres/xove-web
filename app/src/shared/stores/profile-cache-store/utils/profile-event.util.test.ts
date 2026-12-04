import { describe, expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import type { ProfileEntry } from "../types/profile-entry.types";
import { profileAfter } from "./profile-event.util";

const ready = (): ProfileEntry => ({ status: "ready", profile: aProfile({ name: "Marina", about: "Hi" }) });

describe("profileAfter", () => {
  it("takes their whole profile when it changed", () => {
    const changed = aProfile({ name: "Marina", about: "Back soon", banner: "/b/2" });

    expect(profileAfter(ready(), { type: "profile.changed", data: { profile: changed } })).toEqual({
      status: "ready",
      profile: changed,
    });
  });

  it("takes their new name and picture, keeping the rest", () => {
    const entry = ready();
    const code = entry.status === "ready" ? entry.profile.code : "";

    expect(
      profileAfter(entry, { type: "person.changed", data: { code, name: "Marina Luz", picture: "/p/3" } }),
    ).toEqual({
      status: "ready",
      profile: aProfile({ name: "Marina Luz", about: "Hi", picture: "/p/3" }),
    });
  });

  it("leaves someone else's profile, and one still loading or missing, as it is", () => {
    const entry = ready();
    const other = aProfile({ code: "OTHER001" });

    expect(profileAfter(entry, { type: "profile.changed", data: { profile: other } })).toBe(entry);
    expect(
      profileAfter(entry, { type: "person.changed", data: { code: "OTHER001", name: "Bia", picture: null } }),
    ).toBe(entry);
    expect(profileAfter({ status: "missing" }, { type: "profile.changed", data: { profile: other } })).toEqual({
      status: "missing",
    });
    expect(profileAfter(undefined, { type: "profile.changed", data: { profile: other } })).toBeUndefined();
  });
});
