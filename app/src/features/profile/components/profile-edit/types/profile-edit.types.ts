import type { ImageKind, MyProfile } from "@services/xove-api-service";
import type { ProfileDraft } from "../../../types/my-profile.types";

export interface ProfileEditProps {
  mine: MyProfile;
  draft: ProfileDraft;
  onDraft: (draft: ProfileDraft) => void;
  saving: boolean;
  /** The API's refusal of the last Save, said over the footer. */
  error: string | null;
  onCancel: () => void;
  onSave: () => void;
  /** A picture or banner is saved right after its crop, not by Save. */
  onUpload: (kind: ImageKind, crop: Blob) => Promise<void>;
  onRemoveImage: (kind: ImageKind) => Promise<void>;
}
