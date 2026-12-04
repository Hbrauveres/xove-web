import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { aProfile } from "../../../../../../testing/factories/profile.factory";
import { codeOf, installFakeApi } from "../../../../../../testing/fakes/api.fake";
import { SEARCH_PAUSE_MS } from "../constants/header-search.constants";
import { usePeopleSearch } from "./use-people-search.hook";

beforeEach(() => {
  vi.useFakeTimers();
});

const settle = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

it("searches once typing pauses, not on every key", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  const { result, rerender } = renderHook(({ text }) => usePeopleSearch(text), { initialProps: { text: "ma" } });

  rerender({ text: "mar" });
  await settle(SEARCH_PAUSE_MS - 1);
  expect(server.calls.filter((c) => c.path.startsWith("/api/people?"))).toHaveLength(0);
  await settle(1);

  expect(server.calls.filter((c) => c.path.startsWith("/api/people?"))).toHaveLength(1);
  expect(result.current).toMatchObject({ status: "done", text: "mar", results: [{ name: "Marina" }] });
});

it("asks nothing and shows nothing under 2 characters", async () => {
  const server = installFakeApi();
  const { result } = renderHook(() => usePeopleSearch("m"));

  await settle(SEARCH_PAUSE_MS);

  expect(result.current).toEqual({ status: "idle" });
  expect(server.calls).toHaveLength(0);
});

it("says the API's words past the limit", async () => {
  const server = installFakeApi();
  server.failures.set("GET /api/people?q=ma", {
    status: 429,
    body: { status: 429, detail: "Too many searches. Try again in 40 s." },
  });
  const { result } = renderHook(() => usePeopleSearch("ma"));

  await settle(SEARCH_PAUSE_MS);

  expect(result.current).toEqual({ status: "failed", message: "Too many searches. Try again in 40 s." });
});
