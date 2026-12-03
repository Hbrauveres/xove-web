import type { MyProfile } from "@services/xove-api-service";
import type { ProfileDraft } from "../../../types/my-profile.types";

export interface ProfileNameFieldProps {
  mine: MyProfile;
  draft: ProfileDraft;
  onName: (name: string) => void;
}
