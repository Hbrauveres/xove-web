import { useParams } from "react-router";
import { ProfileScreen } from "@features/profile";
import { useAuth } from "@shared/stores/auth-store";
import { useProfile } from "@shared/stores/profile-cache-store";
import { codeIn } from "@shared/utils/code-format.util";
import { ScreenLayer } from "../screen-layer";

/** A profile over the room: the layer's bar names whose it is. */
export function ProfileLayer() {
  const code = codeIn(useParams().code ?? "");
  const { state } = useAuth();
  const mine = state.status === "signedIn" && state.me.code === code ? state.me : null;
  const entry = useProfile(code);
  const name = mine?.name ?? (entry.status === "ready" ? entry.profile.name : "Profile");
  return (
    <ScreenLayer title={name}>
      <ProfileScreen place="layer" />
    </ScreenLayer>
  );
}
