import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { eventStream } from "@services/event-stream-service";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { MY_CODE } from "@testing/factories/person-code.factory";
import { aProfile } from "@testing/factories/profile.factory";
import { useProfileComments } from "./use-profile-comments.hook";

const MARINA = "P0000002";

function withMarina() {
  const server = installFakeApi({ me: aUser({ status: "MEMBER", code: MY_CODE, name: "Me" }) });
  server.profiles = [aProfile({ code: MARINA, name: "Marina" })];
  return server;
}

it("reads a profile's comments, and adds one", async () => {
  withMarina();
  const { result } = renderHook(() => useProfileComments(MARINA));
  await waitFor(() => expect(result.current.state.status).toBe("ready"));

  let answer: string | null = "";
  await act(async () => {
    answer = await result.current.add("Same time next week?");
  });

  expect(answer).toBeNull();
  const state = result.current.state;
  expect(state.status === "ready" && state.comments.comments.map((c) => c.text)).toEqual(["Same time next week?"]);
});

it("reads them again when the stream says they changed", async () => {
  const server = withMarina();
  eventStream.connect();
  const { result } = renderHook(() => useProfileComments(MARINA));
  await waitFor(() => expect(result.current.state.status).toBe("ready"));

  server.comments.push({
    code: "C9",
    owner: MARINA,
    author: MARINA,
    replyTo: null,
    text: "hi all",
    at: new Date().toISOString(),
  });
  act(() => server.send("comments.changed", { code: MARINA }));

  await waitFor(() => {
    const state = result.current.state;
    expect(state.status === "ready" && state.comments.count).toBe(1);
  });
});

it("says why an act was refused", async () => {
  const server = withMarina();
  server.commentsOff.add(MARINA);
  const { result } = renderHook(() => useProfileComments(MARINA));
  await waitFor(() => expect(result.current.state.status).toBe("ready"));

  let answer: string | null = null;
  await act(async () => {
    answer = await result.current.add("hello");
  });

  expect(answer).toBe("Comments are off on this profile.");
});

it("keeps the same answer and acts while nothing changed, so what uses them doesn't redo its work", async () => {
  withMarina();
  const { result, rerender } = renderHook(() => useProfileComments(MARINA));
  await waitFor(() => expect(result.current.state.status).toBe("ready"));
  const first = result.current;

  rerender();

  expect(result.current).toBe(first);
});
