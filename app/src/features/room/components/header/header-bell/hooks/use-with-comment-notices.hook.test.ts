import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { eventStream } from "@services/event-stream-service";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import type { ActivityEvent, Friend } from "../../../../types/room-view.types";
import { useWithCommentNotices } from "./use-with-comment-notices.hook";

it("puts a comment among the room's events by its time, and names its author", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  eventStream.connect();
  const early = Date.parse("2026-12-04T09:00:00Z");
  const late = Date.parse("2026-12-04T11:00:00Z");
  const events: ActivityEvent[] = [
    { id: "a", kind: "joined", actorId: "P0000009", at: early },
    { id: "b", kind: "left", actorId: "P0000009", at: late },
  ];
  const people: Friend[] = [{ id: "P0000009", name: "Bruno", hue: 10, picture: null, online: true }];
  const { result } = renderHook(() => useWithCommentNotices(events, people));
  await act(async () => {});

  act(() =>
    server.send("comment.added", {
      code: "P0000099",
      by: "P0000002",
      name: "Gabriela Souza",
      picture: null,
      at: "2026-12-04T10:00:00Z",
      reply: false,
    }),
  );

  expect(result.current.events.map((e) => e.kind)).toEqual(["joined", "comment", "left"]);
  expect(result.current.people.map((p) => p.name)).toEqual(["Bruno", "Gabriela Souza"]);
});
