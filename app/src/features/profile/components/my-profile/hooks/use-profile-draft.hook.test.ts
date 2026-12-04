import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ApiError } from "@services/xove-api-service";
import { aProfile } from "@testing/factories/profile.factory";
import { useProfileDraft } from "./use-profile-draft.hook";

const mine = { profile: aProfile({ name: "Veres", about: null }), nameChangesLeft: 3, nextNameChangeAt: null };

it("starts a draft from my profile, and Cancel drops it", () => {
  const { result } = renderHook(() => useProfileDraft(mine, vi.fn()));

  act(() => result.current.edit());
  expect(result.current.draft).toEqual({ name: "Veres", about: "", accounts: [] });
  act(() => result.current.cancel());
  expect(result.current.draft).toBeNull();
});

it("saves the draft, leaving edit mode; a refusal stays in edit mode, said", async () => {
  const change = vi.fn().mockResolvedValueOnce(mine).mockRejectedValueOnce(new ApiError(400, "About is too long."));
  const { result } = renderHook(() => useProfileDraft(mine, change));

  act(() => result.current.edit());
  await act(() => result.current.save());
  expect(result.current.draft).toBeNull();

  act(() => result.current.edit());
  await act(() => result.current.save());
  expect(result.current.draft).not.toBeNull();
  expect(result.current.error).toBe("About is too long.");
});

it("doesn't send a draft that breaks a rule", async () => {
  const change = vi.fn();
  const { result } = renderHook(() => useProfileDraft(mine, change));

  act(() => result.current.edit());
  act(() => result.current.setDraft({ name: "V", about: "", accounts: [] }));
  await act(() => result.current.save());

  expect(change).not.toHaveBeenCalled();
});
