import { useParams } from "react-router";
import { ProfileScreen } from "@features/profile";
import { useAuth } from "@shared/stores/auth-store";
import { useProfile } from "@shared/stores/profile-cache-store";
import { codeIn } from "@shared/utils/code-format.util";
import { ScreenLayer } from "../screen-layer";
import { PROFILE_BAR_TITLE } from "./constants/profile-layer.constants";

/** A profile over the room, named by whose it is; its bar says "User profile" until the name scrolls under it. */
export function ProfileLayer() {
  const code = codeIn(useParams().code ?? "");
  const { state } = useAuth();
  const mine = state.status === "signedIn" && state.me.code === code ? state.me : null;
  const entry = useProfile(code);
  const name = mine?.name ?? (entry.status === "ready" ? entry.profile.name : "Profile");
  return (
    <ScreenLayer title={name} barTitle={PROFILE_BAR_TITLE}>
      <ProfileScreen place="layer" />
    </ScreenLayer>
  );
}
