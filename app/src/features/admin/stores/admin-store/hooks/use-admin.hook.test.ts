import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { aUser, installFakeApi } from "../../../../../testing/fakes/api.fake";
import { useAdmin } from "./use-admin.hook";

it("loads the lists as the page opens, and its actions change them", async () => {
  installFakeApi({
    me: aUser({ admin: true }),
    requests: [],
    members: [{ code: "P0000002", email: "ana@example.com", name: "Ana Souza", avatarUrl: null, admin: false }],
  });
  const { result } = renderHook(() => useAdmin());
  expect(result.current.lists).toBeNull();
  await waitFor(() => expect(result.current.lists?.members.map((m) => m.code)).toEqual(["P0000002"]));

  await act(() => result.current.remove("P0000002"));

  expect(result.current.lists?.members).toEqual([]);
});
