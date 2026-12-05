import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { api, ApiError, type MyProfile } from "@services/xove-api-service";
import { aProfile } from "@testing/factories/profile.factory";
import type { ProfileCall } from "../../../types/my-profile.types";
import { usePieceEdit } from "./use-piece-edit.hook";

const anAccount = () => ({ network: "STEAM", handle: "veres", url: null }) as const;
const aMine = (): MyProfile => ({
  profile: aProfile({ name: "Veres", about: null, accounts: [anAccount()] }),
  nameChangesLeft: 3,
  nextNameChangeAt: null,
});
const through = (mine: MyProfile) => vi.fn(async (call: ProfileCall) => call(mine));

it("opens one piece at a time, starting from what shows; Cancel closes it", () => {
  const mine = aMine();
  const { result } = renderHook(() => usePieceEdit(mine, through(mine)));

  act(() => result.current.edit("about"));
  expect(result.current.open).toBe("about");
  expect(result.current.text).toBe("");
  act(() => result.current.edit("name"));
  expect(result.current.open).toBe("name");
  expect(result.current.text).toBe("Veres");
  act(() => result.current.cancel());
  expect(result.current.open).toBeNull();
});

it("saves only the open piece, the rest as the API last gave it, then closes", async () => {
  const mine = aMine();
  const save = vi.spyOn(api.myProfile, "save").mockResolvedValue(mine);
  const { result } = renderHook(() => usePieceEdit(mine, through(mine)));

  act(() => result.current.edit("about"));
  act(() => result.current.setText("Friday games."));
  await act(() => result.current.save());

  expect(save).toHaveBeenCalledWith({ name: "Veres", about: "Friday games.", accounts: [anAccount()] });
  expect(result.current.open).toBeNull();
});

it("closes without a call when nothing changed", async () => {
  const mine = aMine();
  const change = through(mine);
  const { result } = renderHook(() => usePieceEdit(mine, change));

  act(() => result.current.edit("name"));
  await act(() => result.current.save());

  expect(change).not.toHaveBeenCalled();
  expect(result.current.open).toBeNull();
});

it("a refusal keeps the piece open with its text, said under it", async () => {
  const mine = aMine();
  const change = vi.fn().mockRejectedValue(new ApiError(422, "About can't have < or >."));
  const { result } = renderHook(() => usePieceEdit(mine, change));

  act(() => result.current.edit("about"));
  act(() => result.current.setText("Hi there"));
  await act(() => result.current.save());

  expect(result.current.open).toBe("about");
  expect(result.current.text).toBe("Hi there");
  expect(result.current.error).toBe("About can't have < or >.");
});

it("doesn't send a piece that breaks its rule", async () => {
  const mine = aMine();
  const change = through(mine);
  const { result } = renderHook(() => usePieceEdit(mine, change));

  act(() => result.current.edit("name"));
  act(() => result.current.setText("V"));
  await act(() => result.current.save());

  expect(change).not.toHaveBeenCalled();
  expect(result.current.canSave).toBe(false);
});
