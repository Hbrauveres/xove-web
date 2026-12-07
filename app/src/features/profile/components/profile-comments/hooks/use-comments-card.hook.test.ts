import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { ProfileComment } from "@services/xove-api-service";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { MY_CODE } from "@testing/factories/person-code.factory";
import { aProfile } from "@testing/factories/profile.factory";
import { toastStore } from "@shared/stores/toast-store";
import { useCommentsCard } from "./use-comments-card.hook";

const MARINA = "P0000002";

const card = async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER", code: MY_CODE }) });
  server.profiles = [aProfile({ code: MARINA, name: "Marina" })];
  const hook = renderHook(() => useCommentsCard(MARINA));
  await waitFor(() => expect(hook.result.current.state.status).toBe("ready"));
  return { server, result: hook.result };
};

it("keeps one box open at a time: writing closes the reply, replying closes the writing", async () => {
  const { result } = await card();
  const first = { code: "C0000001", name: "Gabriela" } as ProfileComment;

  act(() => result.current.write());
  act(() => result.current.reply(first));
  expect(result.current.writing).toBe(false);
  expect(result.current.replyingTo).toBe(first);

  act(() => result.current.write());
  expect(result.current.writing).toBe(true);
  expect(result.current.replyingTo).toBeNull();
});

it("closes the box once a comment is sent, and keeps it open with the reason when refused", async () => {
  const { result } = await card();

  act(() => result.current.write());
  let refused: string | null = null;
  await act(async () => void (refused = await result.current.send("x".repeat(501))));
  expect(refused).toMatch(/up to 500/);
  expect(result.current.writing).toBe(true);

  await act(async () => void (await result.current.send("Friday?")));
  expect(result.current.writing).toBe(false);
  expect(result.current.count).toBe(1);
});

it("deletes the comment asked about once confirmed", async () => {
  const { server, result } = await card();
  await act(async () => void (await result.current.send("Friday?")));
  const mine = result.current.shown?.comments[0];

  act(() => result.current.askDelete(mine ?? null));
  await act(async () => void (await result.current.confirmDelete()));

  expect(result.current.deleting).toBeNull();
  expect(server.comments).toHaveLength(0);
  await waitFor(() => expect(result.current.count).toBe(0));
});

it("keeps the same card while nothing changed", async () => {
  installFakeApi({ me: aUser({ status: "MEMBER", code: MY_CODE, name: "Me" }) });
  const { result, rerender } = renderHook(() => useCommentsCard(MY_CODE));
  await waitFor(() => expect(result.current.read).toBe(true));
  const first = result.current;

  rerender();

  expect(result.current).toBe(first);
});

/** My own card, its comments on. */
const mine = async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER", code: MY_CODE }) });
  server.profiles = [aProfile({ code: MY_CODE, name: "Henrique" })];
  const hook = renderHook(() => useCommentsCard(MY_CODE));
  await waitFor(() => expect(hook.result.current.on).toBe(true));
  return { server, result: hook.result };
};

it("turns off at once, before the API answers", async () => {
  const { server, result } = await mine();
  server.hanging.add("PUT /api/me/comments");

  act(() => void result.current.turn());

  expect(result.current.on).toBe(false);
});

it("sends a second flip only once the first is answered, never two at once", async () => {
  const { server, result } = await mine();
  server.hanging.add("PUT /api/me/comments");
  const puts = () => server.calls.filter((c) => c.method === "PUT").map((c) => c.body);

  act(() => void result.current.turn());
  act(() => void result.current.turn());

  expect(puts()).toEqual([{ on: false }]);
  expect(result.current.on).toBe(true);
});

it("saves the last flip after the first, and shows it", async () => {
  const { server, result } = await mine();
  const puts = () => server.calls.filter((c) => c.method === "PUT").map((c) => c.body);

  act(() => void result.current.turn());
  act(() => void result.current.turn());

  await waitFor(() => expect(puts()).toEqual([{ on: false }, { on: true }]));
  await waitFor(() => expect(result.current.on).toBe(true));
});

it("goes back on, saying why in a toast, when the API refuses", async () => {
  const { server, result } = await mine();
  const show = vi.spyOn(toastStore, "show");
  server.failures.set("PUT /api/me/comments", { status: 400, body: { detail: "Can't save that now." } });

  await act(() => result.current.turn());

  expect(result.current.on).toBe(true);
  expect(show).toHaveBeenCalledWith("Can't save that now.");
  expect(result.current.error).toBeNull();
});
