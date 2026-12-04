import { aProfile } from "../../../../testing/factories/profile.factory";
import { renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { codeOf, installFakeApi } from "../../../../testing/fakes/api.fake";
import { useProfile } from "./use-profile.hook";

it("loads the profile for its code and gives it once it's here", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];

  const { result } = renderHook(() => useProfile(codeOf(7)));

  expect(result.current.status).toBe("loading");
  await waitFor(() => expect(result.current).toMatchObject({ status: "ready", profile: { name: "Marina" } }));
});
