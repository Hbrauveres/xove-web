import { renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { installFakeApi } from "@testing/fakes/api.fake";
import { useCardReady } from "./use-card-ready.hook";

it("asks for nothing until it's asked", () => {
  const server = installFakeApi();
  renderHook(() => useCardReady("P0000002", false));
  expect(server.calls.filter((c) => c.path === "/api/people/P0000002")).toEqual([]);
});

it("is ready once the profile is there and its pictures decoded", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: "P0000002", name: "Marina", picture: "/marina.webp" })];
  const decoding: (() => void)[] = [];
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      decode = () => new Promise<void>((done) => decoding.push(done));
    },
  );
  const { result } = renderHook(() => useCardReady("P0000002", true));
  await waitFor(() => expect(decoding).toHaveLength(1));
  expect(result.current.ready).toBe(false);
  decoding[0]?.();
  await waitFor(() => expect(result.current.ready).toBe(true));
});

it("is ready when there's no one with that code: the card says so", async () => {
  installFakeApi();
  const { result } = renderHook(() => useCardReady("P9999999", true));
  await waitFor(() => expect(result.current.ready).toBe(true));
});

it("is ready when the profile failed, without asking again: the card says so", async () => {
  const server = installFakeApi();
  server.failures.set("GET /api/people/P0000002", { status: 500 });
  const { result } = renderHook(() => useCardReady("P0000002", true));
  await waitFor(() => expect(result.current).toMatchObject({ ready: true, entry: { status: "failed" } }));
  expect(server.calls.filter((c) => c.path === "/api/people/P0000002")).toHaveLength(1);
});
