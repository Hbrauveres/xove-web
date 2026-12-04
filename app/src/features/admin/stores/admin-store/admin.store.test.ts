import { describe, expect, it } from "vitest";
import type { AccessRequestView, MemberView } from "@services/xove-api-service";
import { aUser, installFakeApi } from "../../../../testing/fakes/api.fake";
import { eventStream } from "@services/event-stream-service";
import { sendEvent } from "../../../../testing/fakes/event-source.fake";
import { AdminStore } from "./admin.store";

const anAdmin = () => aUser({ email: "admin@example.com", name: "Admin", status: "MEMBER", admin: true });
const aRequest = (): AccessRequestView => ({
  code: "P0000007",
  email: "bruno@example.com",
  name: "Bruno",
  avatarUrl: null,
  message: "it's me",
  createdAt: new Date().toISOString(),
});
const someMembers = (): MemberView[] => [
  { code: "P0000001", email: "admin@example.com", name: "Admin", avatarUrl: null, admin: true },
  { code: "P0000002", email: "ana@example.com", name: "Ana Souza", avatarUrl: null, admin: false },
];

describe("the admin store", () => {
  it("starts with no lists, then has both once loaded", async () => {
    installFakeApi({ me: anAdmin(), requests: [aRequest()], members: someMembers() });
    const store = new AdminStore();
    expect(store.getState()).toEqual({ lists: null, error: null, busy: false, asking: null });

    await store.load();

    expect(store.getState().lists?.requests.map((r) => r.code)).toEqual(["P0000007"]);
    expect(store.getState().lists?.members.map((m) => m.code)).toEqual(["P0000001", "P0000002"]);
  });

  it("tells its readers each change", async () => {
    installFakeApi({ me: anAdmin(), requests: [], members: someMembers() });
    const store = new AdminStore();
    let told = 0;
    const stop = store.subscribe(() => told++);
    await store.load();
    stop();
    await store.load();
    expect(told).toBe(1);
  });

  it("approves a request, busy meanwhile, then reloads both lists", async () => {
    const server = installFakeApi({ me: anAdmin(), requests: [aRequest()], members: someMembers() });
    const store = new AdminStore();
    await store.load();

    const done = store.approve("P0000007");
    expect(store.getState().busy).toBe(true);
    await done;

    expect(
      server.calls.some((c) => c.method === "POST" && c.path === "/api/admin/access-requests/P0000007/approve"),
    ).toBe(true);
    expect(store.getState()).toMatchObject({ busy: false, error: null });
    expect(store.getState().lists?.requests).toEqual([]);
  });

  it("declines a request and removes a member, each by its own call", async () => {
    const server = installFakeApi({ me: anAdmin(), requests: [aRequest()], members: someMembers() });
    const store = new AdminStore();
    await store.decline("P0000007");
    await store.remove("P0000002");
    expect(server.calls.some((c) => c.path === "/api/admin/access-requests/P0000007/decline")).toBe(true);
    expect(server.calls.some((c) => c.method === "DELETE" && c.path === "/api/admin/members/P0000002")).toBe(true);
    expect(store.getState().lists?.members.map((m) => m.code)).toEqual(["P0000001"]);
  });

  it("keeps the API's words when an action fails, and still reloads", async () => {
    const server = installFakeApi({ me: anAdmin(), requests: [aRequest()], members: someMembers() });
    server.failures.set("POST /api/admin/access-requests/P0000007/approve", {
      status: 409,
      body: { detail: "This request was already decided" },
    });
    const store = new AdminStore();
    await store.approve("P0000007");
    expect(store.getState()).toMatchObject({ busy: false, error: "This request was already decided" });
    expect(store.getState().lists?.requests.map((r) => r.code)).toEqual(["P0000007"]);
  });

  it("says when the lists can't load", async () => {
    const server = installFakeApi({ me: anAdmin(), requests: [], members: someMembers() });
    server.failures.set("GET /api/admin/members", { status: 403, body: { detail: "Admins only" } });
    const store = new AdminStore();
    await store.load();
    expect(store.getState()).toMatchObject({ lists: null, error: "Admins only" });
  });

  it("asks about one member's removal at a time, and any action ending closes the question", async () => {
    installFakeApi({ me: anAdmin(), requests: [aRequest()], members: someMembers() });
    const store = new AdminStore();
    store.ask("P0000002");
    store.ask("P0000001");
    expect(store.getState().asking).toBe("P0000001");
    await store.approve("P0000007");
    expect(store.getState().asking).toBeNull();
  });

  it("adds a new request as the event stream tells it, while followed, and stops after", async () => {
    installFakeApi({ me: anAdmin(), requests: [], members: someMembers() });
    const store = new AdminStore();
    await store.load();
    eventStream.connect();
    const stop = store.follow();

    sendEvent("access.requested", { request: aRequest() });
    expect(store.getState().lists?.requests.map((r) => r.code)).toEqual(["P0000007"]);

    stop();
    sendEvent("access.decided", { code: "P0000007" });
    expect(store.getState().lists?.requests).toHaveLength(1);
  });
});
