import { aProfile } from "../../../testing/factories/profile.factory";
import { expect, it } from "vitest";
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
