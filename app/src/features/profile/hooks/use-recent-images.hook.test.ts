import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { toastStore } from "@shared/stores/toast-store";
import { installFakeApi } from "../../../testing/fakes/api.fake";
import { aRecentImage } from "../../../testing/factories/recent-image.factory";
import { useRecentImages } from "./use-recent-images.hook";

it("reads the list of that kind when it opens", async () => {
  const server = installFakeApi();
  server.originals.banner = [aRecentImage({ code: "BANNER01", inUse: true })];
  server.originals.picture = [aRecentImage({ code: "PICTURE1" })];

  const { result } = renderHook(() => useRecentImages("banner"));

  await waitFor(() => expect(result.current.list?.map((r) => r.code)).toEqual(["BANNER01"]));
});

it("forgets one for good: gone from the list and from the server", async () => {
  const server = installFakeApi();
  server.originals.picture = [aRecentImage({ code: "INUSE001", inUse: true }), aRecentImage({ code: "OLDONE01" })];
  const { result } = renderHook(() => useRecentImages("picture"));
  await waitFor(() => expect(result.current.list).toHaveLength(2));

  await act(() => result.current.forget("OLDONE01"));

  expect(result.current.list?.map((r) => r.code)).toEqual(["INUSE001"]);
  expect(server.originals.picture.map((r) => r.code)).toEqual(["INUSE001"]);
});

it("says a refusal in the toast and keeps the one in use", async () => {
  const server = installFakeApi();
  server.originals.picture = [aRecentImage({ code: "INUSE001", inUse: true })];
  const show = vi.spyOn(toastStore, "show");
  const { result } = renderHook(() => useRecentImages("picture"));
  await waitFor(() => expect(result.current.list).toHaveLength(1));

  await act(() => result.current.forget("INUSE001"));

  expect(show).toHaveBeenCalledWith("That image is in use: remove it first.");
  expect(result.current.list).toHaveLength(1);
});
