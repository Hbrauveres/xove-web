import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { eventStream } from "@services/event-stream-service";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { useCommentNotices } from "./use-comment-notices.hook";

const comment = (reply = false, at = "2026-12-04T10:00:00Z") => ({
  code: "P0000999",
  by: "P0000002",
  name: "Gabriela Souza",
  picture: null,
  at,
  reply,
});

it("hears a comment or a reply on my profile, with who left it", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  eventStream.connect();
  const { result } = renderHook(() => useCommentNotices());
  await act(async () => {});

  act(() => server.send("comment.added", comment()));
  act(() => server.send("comment.added", comment(true, "2026-12-04T10:05:00Z")));

  expect(result.current.events.map((e) => e.kind)).toEqual(["comment", "reply"]);
  expect(result.current.events[0]?.actorId).toBe("P0000002");
  expect(result.current.authors).toEqual([expect.objectContaining({ id: "P0000002", name: "Gabriela Souza" })]);
});

it("counts the same notice once, heard again after a fresh snapshot", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  eventStream.connect();
  const { result } = renderHook(() => useCommentNotices());
  await act(async () => {});

  act(() => server.send("comment.added", comment()));
  act(() => server.send("comment.added", comment()));

  expect(result.current.events).toHaveLength(1);
});

it("keeps a comment and a reply from the same person at the same moment apart", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  eventStream.connect();
  const { result } = renderHook(() => useCommentNotices());
  await act(async () => {});

  act(() => server.send("comment.added", comment()));
  act(() => server.send("comment.added", comment(true)));

  expect(result.current.events.map((e) => e.kind)).toEqual(["comment", "reply"]);
});
