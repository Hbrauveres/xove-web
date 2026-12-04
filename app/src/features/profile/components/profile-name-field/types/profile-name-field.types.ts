import type { MyProfile } from "@services/xove-api-service";

export interface ProfileNameFieldProps {
  mine: MyProfile;
  /** The name as it's being typed. */
  name: string;
  onName: (name: string) => void;
}
