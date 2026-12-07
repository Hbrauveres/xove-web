import { expect, it, vi } from "vitest";
import { api } from "@services/xove-api-service";
import { aProfile } from "@testing/factories/profile.factory";
import { stepCall } from "./step-call.util";

it("makes each of the editor's steps the API's banner call", async () => {
  const mine = { profile: aProfile(), nameChangesLeft: 3, nextNameChangeAt: null };
  const crop = vi.spyOn(api.myProfile, "cropImage").mockResolvedValue(mine);
  const save = vi.spyOn(api.myProfile, "saveBannerLook").mockResolvedValue(mine);
  const area = { x: 0, y: 0, w: 1500, h: 500 };
  const look = { shows: "image" as const };
  await stepCall({ kind: "image", save: { kind: "crop", original: "B0000001", crop: area } })(mine);
  await stepCall({ kind: "look", look })(mine);
  expect(crop).toHaveBeenCalledWith("banner", "B0000001", area);
  expect(save).toHaveBeenCalledWith(look);
});
