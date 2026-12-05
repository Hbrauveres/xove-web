import { expect, it, vi } from "vitest";
import { api } from "@services/xove-api-service";
import { aProfile } from "@testing/factories/profile.factory";
import { stepCall } from "./step-call.util";

it("makes each of the editor's steps the API's banner call", async () => {
  const mine = { profile: aProfile(), nameChangesLeft: 3, nextNameChangeAt: null };
  const upload = vi.spyOn(api.myProfile, "uploadImage").mockResolvedValue(mine);
  const remove = vi.spyOn(api.myProfile, "removeImage").mockResolvedValue(mine);
  const save = vi.spyOn(api.myProfile, "saveBannerLook").mockResolvedValue(mine);
  const crop = new Blob();
  const look = { shows: "image" as const };
  await stepCall({ kind: "upload", crop })(mine);
  await stepCall({ kind: "remove" })(mine);
  await stepCall({ kind: "look", look })(mine);
  expect(upload).toHaveBeenCalledWith("banner", crop);
  expect(remove).toHaveBeenCalledWith("banner");
  expect(save).toHaveBeenCalledWith(look);
});
