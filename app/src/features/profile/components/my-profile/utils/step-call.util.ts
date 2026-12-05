import { api } from "@services/xove-api-service";
import type { SaveStep } from "../../../types/banner-draft.types";
import type { ProfileCall } from "../../../types/my-profile.types";

/** One of the banner editor's steps as a call to the API, for my profile's queue of changes. */
export function stepCall(step: SaveStep): ProfileCall {
  if (step.kind === "upload") return () => api.myProfile.uploadImage("banner", step.crop);
  if (step.kind === "remove") return () => api.myProfile.removeImage("banner");
  return () => api.myProfile.saveBannerLook(step.look);
}
