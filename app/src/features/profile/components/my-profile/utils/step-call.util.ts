import { api } from "@services/xove-api-service";
import { imageCall } from "./image-call.util";
import type { SaveStep } from "../../../types/banner-draft.types";
import type { ProfileCall } from "../../../types/my-profile.types";

/** One of the banner editor's steps as a call to the API, for my profile's queue of changes. */
export function stepCall(step: SaveStep): ProfileCall {
  if (step.kind === "image") return imageCall("banner", step.save);
  return () => api.myProfile.saveBannerLook(step.look);
}
