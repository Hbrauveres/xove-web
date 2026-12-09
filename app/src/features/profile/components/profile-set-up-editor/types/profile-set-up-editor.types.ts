import type { ImageKind } from "@services/xove-api-service";
import type { MyProfile } from "@services/xove-api-service";
import type { ProfileCall } from "../../../types/my-profile.types";

export interface ProfileSetUpEditorProps {
  /** Which editor takes the card's place. */
  editor: ImageKind;
  /** My profile as it is now. */
  mine: MyProfile;
  /** The name as it's typed: the initial and the face follow it. */
  name: string;
  /** A save at the API, as the profile page makes them. */
  change: (call: ProfileCall) => Promise<MyProfile>;
  /** Back to the step's card. */
  onClose: () => void;
  /** The banner's look as it's edited, for the glow. */
  onLook: (paint: string | null) => void;
}
