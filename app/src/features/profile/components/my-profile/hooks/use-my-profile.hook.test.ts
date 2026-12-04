import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { api } from "@services/xove-api-service";
import { profileCacheStore } from "@shared/stores/profile-cache-store";
import { aProfile } from "@testing/factories/profile.factory";
import { MY_CODE } from "@testing/factories/person-code.factory";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { useMyProfile } from "./use-my-profile.hook";

it("asks for my profile, and keeps each change's answer, for the popups too", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.profiles = [aProfile({ code: MY_CODE, name: "Veres", previousNames: ["H"] })];
  const { result } = renderHook(() => useMyProfile());
  await waitFor(() => expect(result.current.state.status).toBe("ready"));

  await act(() => result.current.change(() => api.myProfile.hideAllNames()));

  expect(result.current.state).toMatchObject({ status: "ready", mine: { profile: { previousNames: [] } } });
  expect(profileCacheStore.entry(MY_CODE)).toMatchObject({ status: "ready", profile: { previousNames: [] } });
});

it("says when my profile can't be had", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.failures.set("GET /api/me/profile", { status: 500 });
  const { result } = renderHook(() => useMyProfile());

  await waitFor(() => expect(result.current.state.status).toBe("failed"));
});
