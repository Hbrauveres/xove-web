import { api } from "@services/xove-api-service";
import type { SaveStep } from "../../../types/banner-draft.types";
import type { ImageSave } from "../../../types/image-editor.types";
import type { MyProfile } from "@services/xove-api-service";
import type { ProfileCall } from "../../../types/my-profile.types";
import { imageCall } from "./image-call.util";
import { stepCall } from "./step-call.util";

/**
 * My page's image editors' calls, through `change`: the picture's Save and Remove; the banner's Save, its steps one
 * after the other (a refusal stops the rest and is said in the editor), and its Remove.
 */
export function imageEdits(change: (call: ProfileCall) => Promise<MyProfile>) {
  return {
    picture: {
      onSave: async (save: ImageSave) => void (await change(imageCall("picture", save))),
      onRemove: async () => void (await change(() => api.myProfile.removeImage("picture"))),
    },
    banner: {
      onSave: async (steps: SaveStep[]) => {
        for (const step of steps) await change(stepCall(step));
      },
      onRemove: async () => void (await change(() => api.myProfile.removeImage("banner"))),
    },
  };
}
