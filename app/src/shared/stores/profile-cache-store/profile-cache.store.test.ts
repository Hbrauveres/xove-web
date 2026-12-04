import { aProfile } from "../../../testing/factories/profile.factory";
import { expect, it, vi } from "vitest";
import { eventStream } from "@services/event-stream-service";
import { sendEvent } from "../../../testing/fakes/event-source.fake";
import { codeOf, installFakeApi } from "../../../testing/fakes/api.fake";
import { ProfileCacheStore } from "./profile-cache.store";

it("asks the API once for a profile, then keeps it", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  const cache = new ProfileCacheStore();

  await cache.load(codeOf(7));
  await cache.load(codeOf(7));

  expect(cache.entry(codeOf(7))).toMatchObject({ status: "ready", profile: { name: "Marina" } });
  expect(server.calls.filter((c) => c.path === `/api/people/${codeOf(7)}`)).toHaveLength(1);
});

it("says no one has a code the API doesn't know", async () => {
  installFakeApi();
  const cache = new ProfileCacheStore();

  await cache.load(codeOf(8));

  expect(cache.entry(codeOf(8))).toEqual({ status: "missing" });
});

it("asks again after a failure", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7) })];
  server.failures.set(`GET /api/people/${codeOf(7)}`, { status: 500 });
  const cache = new ProfileCacheStore();

  await cache.load(codeOf(7));
  expect(cache.entry(codeOf(7)).status).toBe("failed");
  server.failures.clear();
  await cache.load(codeOf(7));

  expect(cache.entry(codeOf(7)).status).toBe("ready");
});

it("shows my saved profile at once and tells whoever listens", () => {
  installFakeApi();
  const cache = new ProfileCacheStore();
  let told = 0;
  cache.subscribe(() => told++);

  cache.put(aProfile({ code: codeOf(7), name: "Marina Silva" }));

  expect(cache.entry(codeOf(7))).toMatchObject({ profile: { name: "Marina Silva" } });
  expect(told).toBe(1);
});

it("shows anyone's change in place, as the event stream tells it", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  const cache = new ProfileCacheStore();
  await cache.load(codeOf(7));
  eventStream.connect();
  const told = vi.fn();
  cache.subscribe(told);

  sendEvent("person.changed", { code: codeOf(7), name: "Marina Luz", picture: "/api/people/x/picture?v=2" });

  expect(cache.entry(codeOf(7))).toMatchObject({
    profile: { name: "Marina Luz", picture: "/api/people/x/picture?v=2" },
  });
  expect(told).toHaveBeenCalledTimes(1);
});

it("keeps a change told while the profile was on its way", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  const cache = new ProfileCacheStore();
  eventStream.connect();

  const loading = cache.load(codeOf(7));
  sendEvent("person.changed", { code: codeOf(7), name: "Nina", picture: null });
  await loading;

  expect(cache.entry(codeOf(7))).toMatchObject({ profile: { name: "Nina" } });
});

it("asks again at the next look after the stream comes back, showing the old one meanwhile", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  const cache = new ProfileCacheStore();
  await cache.load(codeOf(7));
  server.profiles = [aProfile({ code: codeOf(7), name: "Nina" })];

  // The stream (back) opens: its snapshot arrives first.
  eventStream.connect();
  await Promise.resolve();
  const loading = cache.load(codeOf(7));
  expect(cache.entry(codeOf(7))).toMatchObject({ profile: { name: "Marina" } });
  await loading;

  expect(cache.entry(codeOf(7))).toMatchObject({ profile: { name: "Nina" } });
  await cache.load(codeOf(7));
  expect(server.calls.filter((c) => c.path === `/api/people/${codeOf(7)}`)).toHaveLength(2);
});
