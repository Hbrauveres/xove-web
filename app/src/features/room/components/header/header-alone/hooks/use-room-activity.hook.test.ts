import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { eventStream } from "@services/event-stream-service";
import { aUser, installFakeApi, MY_CODE, someoneSharing } from "@testing/fakes/api.fake";
import { useRoomActivity } from "./use-room-activity.hook";

it("hears the room's streams start and stop, without a seat", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.seated = false;
  eventStream.connect();
  const { result } = renderHook(() => useRoomActivity(MY_CODE, "Me"));
  await waitFor(() => expect(server.calls.some((c) => c.path === "/api/room/enter")).toBe(false));

  const ana = someoneSharing("Ana Lima", 3);
  act(() => server.send("stream.updated", ana));
  act(() => server.send("stream.ended", { code: ana.code, kind: ana.kind }));

  await waitFor(() => expect(result.current.events.map((e) => e.kind)).toEqual(["started", "stopped"]));
  expect(result.current.people.find((p) => p.id === ana.code)?.name).toBe("Ana");
  expect(server.calls.some((c) => c.path === "/api/room/enter")).toBe(false);
});
