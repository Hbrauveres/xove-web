import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { api } from "@services/xove-api-service";
import { profileCacheStore } from "@shared/stores/profile-cache-store";
import { toastStore } from "@shared/stores/toast-store";
import { aProfile } from "@testing/factories/profile.factory";
import { MY_CODE } from "@testing/factories/person-code.factory";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { withChange } from "../../../utils/profile-draft.util";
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

it("saves my accounts alone, and says a refusal in the toast", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  server.profiles = [aProfile({ code: MY_CODE, name: "Veres", about: "Hi." })];
  const show = vi.spyOn(toastStore, "show");
  const { result } = renderHook(() => useMyProfile());
  await waitFor(() => expect(result.current.state.status).toBe("ready"));
  const steam = { network: "STEAM", handle: "veres", url: null } as const;

  await act(() => result.current.saveAccounts(() => [steam]));
  expect(server.profiles[0]).toMatchObject({ name: "Veres", about: "Hi.", accounts: [steam] });

  server.failures.set("PUT /api/me/profile", { status: 500 });
  await act(() => result.current.saveAccounts(() => []));
  expect(show).toHaveBeenCalled();
  expect(server.profiles[0]?.accounts).toEqual([steam]);
});

it("makes quick changes one after the other, each from the answer to the one before", async () => {
  const server = installFakeApi({ me: aUser({ status: "MEMBER" }) });
  const steam = { network: "STEAM", handle: "veres", url: null } as const;
  const twitch = { network: "TWITCH", handle: "veres", url: null } as const;
  server.profiles = [aProfile({ code: MY_CODE, name: "Veres", accounts: [steam, twitch] })];
  const { result } = renderHook(() => useMyProfile());
  await waitFor(() => expect(result.current.state.status).toBe("ready"));
  const { saveAccounts, change } = result.current;

  await act(() =>
    Promise.all([
      saveAccounts((list) => list.filter((a) => a.network !== "STEAM")),
      saveAccounts((list) => list.filter((a) => a.network !== "TWITCH")),
      change((mine) => api.myProfile.save(withChange(mine, { about: "Hi." }))),
    ]),
  );

  expect(server.profiles[0]).toMatchObject({ about: "Hi.", accounts: [] });
});
