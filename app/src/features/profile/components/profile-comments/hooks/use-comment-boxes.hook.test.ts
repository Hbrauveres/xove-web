import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { ProfileComment } from "@services/xove-api-service";
import { useCommentBoxes } from "./use-comment-boxes.hook";

const aComment = (c: Partial<ProfileComment>): ProfileComment => ({
  code: "C0000001",
  author: "P0000003",
  name: "Rafa",
  picture: null,
  text: "Friday again?",
  at: new Date().toISOString(),
  canDelete: false,
  replies: [],
  ...c,
});

const boxes = (answer: string | null = null) => {
  const add = vi.fn(() => Promise.resolve(answer));
  return { add, ...renderHook(() => useCommentBoxes({ add })) };
};

it("keeps one box open at a time: writing closes the reply, replying closes the writing", () => {
  const { result } = boxes();
  const rafa = aComment({ code: "C1" });

  act(() => result.current.reply(rafa));
  act(() => result.current.write());
  expect(result.current).toMatchObject({ writing: true, replyingTo: null });

  act(() => result.current.reply(rafa));
  expect(result.current).toMatchObject({ writing: false, replyingTo: rafa });
});

it("sends a reply to its comment and closes its box when it went through", async () => {
  const { result, add } = boxes();
  const rafa = aComment({ code: "C1" });
  act(() => result.current.reply(rafa));

  await act(() => result.current.sendReply("Count me in.", rafa));

  expect(add).toHaveBeenCalledWith("Count me in.", "C1");
  expect(result.current.replyingTo).toBeNull();
});

it("keeps the box open, with why, when the comment was refused", async () => {
  const { result } = boxes("Too long");
  act(() => result.current.write());

  let why: string | null = null;
  await act(async () => {
    why = await result.current.send("…");
  });

  expect(why).toBe("Too long");
  expect(result.current.writing).toBe(true);
});
