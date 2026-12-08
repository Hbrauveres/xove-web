import { describe, expect, it } from "vitest";
import { aUser } from "@testing/fakes/api.fake";
import type { AuthState } from "../types/auth.types";
import { authAfter } from "./auth-event.util";

const signedIn = (): AuthState => ({ status: "signedIn", me: aUser({ status: "PENDING", name: "Ana" }) });

describe("authAfter", () => {
  it("lets me in when my access changes", () => {
    const next = authAfter(signedIn(), { type: "access.updated", data: { status: "MEMBER" } });

    expect(next).toMatchObject({ status: "signedIn", me: { status: "MEMBER", name: "Ana" } });
  });

  it("follows my own rename and picture, and no one else's", () => {
    const me = signedIn();
    const code = me.status === "signedIn" ? me.me.code : "";

    expect(authAfter(me, { type: "person.changed", data: { code, name: "Ana Clara", picture: "/p/1" } })).toMatchObject(
      {
        me: { name: "Ana Clara", picture: "/p/1" },
      },
    );
    expect(authAfter(me, { type: "person.changed", data: { code: "OTHER001", name: "Bia", picture: null } })).toBe(me);
  });

  it("keeps Is this you? as /api/me said: the event stream doesn't know it", () => {
    const asked: AuthState = { status: "signedIn", me: aUser({ confirm: true }) };
    const next = authAfter(asked, {
      type: "snapshot",
      data: { me: aUser({ name: "Ana B", confirm: false }), seat: null, room: null, admin: null },
    });

    expect(next).toMatchObject({ status: "signedIn", me: { name: "Ana B", confirm: true } });
  });

  it("takes who I am whole from a snapshot", () => {
    const fresh = aUser({ status: "MEMBER", name: "Ana B" });

    expect(
      authAfter(signedIn(), { type: "snapshot", data: { me: fresh, seat: null, room: null, admin: null } }),
    ).toEqual({ status: "signedIn", me: { ...fresh, confirm: false } });
  });

  it("changes nothing when no one is signed in, or for an event about something else", () => {
    const out: AuthState = { status: "signedOut" };
    const me = signedIn();

    expect(authAfter(out, { type: "access.updated", data: { status: "MEMBER" } })).toBe(out);
    expect(authAfter(me, { type: "person.left", data: { code: "ANA00001" } })).toBe(me);
    expect(authAfter(me, { type: "access.updated", data: { status: "PENDING" } })).toBe(me);
  });
});
