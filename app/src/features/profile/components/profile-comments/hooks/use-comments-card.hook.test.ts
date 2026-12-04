import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import type { ProfileComment } from "@services/xove-api-service";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { MY_CODE } from "@testing/factories/person-code.factory";
import { aProfile } from "@testing/factories/profile.factory";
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
