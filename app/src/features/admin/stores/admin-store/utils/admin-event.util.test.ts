import { describe, expect, it } from "vitest";
import type { AccessRequestView, MemberView } from "@services/xove-api-service";
import { listsAfter } from "./admin-event.util";

const aRequest = (code: string): AccessRequestView => ({
  code,
  email: `${code}@example.com`,
  name: code,
  avatarUrl: null,
  message: null,
  createdAt: "2026-12-04T20:00:00Z",
});
const aMember = (code: string): MemberView => ({
  code,
  email: `${code}@example.com`,
  name: code,
  avatarUrl: null,
  admin: false,
});

describe("listsAfter", () => {
  it("adds a request once, and drops it when it's decided", () => {
    const lists = { requests: [], members: [] };
    const asked = listsAfter(listsAfter(lists, { type: "access.requested", data: { request: aRequest("ANA00001") } }), {
      type: "access.requested",
      data: { request: aRequest("ANA00001") },
    });
    expect(asked?.requests.map((r) => r.code)).toEqual(["ANA00001"]);

    expect(listsAfter(asked, { type: "access.decided", data: { code: "ANA00001" } })?.requests).toEqual([]);
  });

  it("adds and removes members", () => {
    const lists = { requests: [], members: [aMember("BIA00002")] };

    const added = listsAfter(lists, { type: "member.added", data: { member: aMember("ANA00001") } });
    expect(added?.members.map((m) => m.code)).toEqual(["BIA00002", "ANA00001"]);
    expect(
      listsAfter(added, { type: "member.removed", data: { code: "BIA00002" } })?.members.map((m) => m.code),
    ).toEqual(["ANA00001"]);
  });

  it("takes both lists whole from a snapshot, and waits for them before anything else", () => {
    const admin = { requests: [aRequest("ANA00001")], members: [aMember("BIA00002")] };

    expect(listsAfter(null, { type: "member.removed", data: { code: "BIA00002" } })).toBeNull();
    expect(listsAfter(null, { type: "snapshot", data: { me: null as never, seat: null, room: null, admin } })).toEqual(
      admin,
    );
  });
});
