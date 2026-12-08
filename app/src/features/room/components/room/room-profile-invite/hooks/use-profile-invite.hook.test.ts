import { renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { saveInviteAnswered } from "@services/preferences-service";
import { aProfile } from "@testing/factories/profile.factory";
import { installFakeApi, MY_CODE } from "@testing/fakes/api.fake";
import { useProfileInvite } from "./use-profile-invite.hook";

const inRoom = ({ children }: { children: ReactNode }) =>
  createElement(MemoryRouter, { initialEntries: ["/room"] }, children);

function oldAndEmpty() {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: MY_CODE, joined: "2024-01-15" })];
  return server;
}

it("asks for my profile and gives it when the invite is due", async () => {
  oldAndEmpty();
  const { result } = renderHook(() => useProfileInvite(MY_CODE), { wrapper: inRoom });
  await waitFor(() => expect(result.current.profile?.code).toBe(MY_CODE));
});

it("gives nothing once my profile has something of my own", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: MY_CODE, joined: "2024-01-15", about: "Hi" })];
  const { result } = renderHook(() => useProfileInvite(MY_CODE), { wrapper: inRoom });
  await waitFor(() => expect(server.calls.length).toBeGreaterThan(0));
  expect(result.current.profile).toBeNull();
});

it("asks the API nothing once this browser answered", () => {
  const server = oldAndEmpty();
  saveInviteAnswered();
  const { result } = renderHook(() => useProfileInvite(MY_CODE), { wrapper: inRoom });
  expect(result.current.profile).toBeNull();
  expect(server.calls).toEqual([]);
});
