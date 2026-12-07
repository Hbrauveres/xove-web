import { expect, it, vi } from "vitest";
import { api } from "@services/xove-api-service";
import { aProfile } from "@testing/factories/profile.factory";
import type { ProfileCall } from "../../../types/my-profile.types";
import { imageEdits } from "./image-edits.util";

const mine = { profile: aProfile(), nameChangesLeft: 3, nextNameChangeAt: null };
const through = () => vi.fn(async (call: ProfileCall) => call(mine));

it("removes each image through the page's change", async () => {
  const remove = vi.spyOn(api.myProfile, "removeImage").mockResolvedValue(mine);
  const change = through();

  await imageEdits(change).picture.onRemove();
  await imageEdits(change).banner.onRemove();

  expect(remove.mock.calls).toEqual([["picture"], ["banner"]]);
  expect(change).toHaveBeenCalledTimes(2);
});

it("makes the banner's steps in order, stopping at a refusal", async () => {
  const crop = vi.spyOn(api.myProfile, "cropImage").mockRejectedValue(new Error("No such image"));
  const look = vi.spyOn(api.myProfile, "saveBannerLook").mockResolvedValue(mine);
  const image = {
    kind: "image" as const,
    save: { kind: "crop" as const, original: "B0000001", crop: { x: 0, y: 0, w: 1500, h: 500 } },
  };

  await expect(
    imageEdits(through()).banner.onSave([image, { kind: "look", look: { shows: "image" } }]),
  ).rejects.toThrow();

  expect(crop).toHaveBeenCalled();
  expect(look).not.toHaveBeenCalled();
});
