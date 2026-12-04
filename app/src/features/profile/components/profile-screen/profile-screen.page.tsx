import { useParams } from "react-router";
import { Toast } from "@shared/components/toast";
import { useAuth } from "@shared/stores/auth-store";
import { codeIn } from "@shared/utils/code-format.util";
import { MyProfile } from "../my-profile";
import { SomeonesProfile } from "../someones-profile";
import type { ProfileScreenProps } from "./types/profile-screen.types";

/**
 * `/u/<code>`, the one profile screen: mine with editing on, someone's read-only. The code is
 * taken as typed (any case, with or without its hyphen). Over the room or alone: the routes decide.
 */
export function ProfileScreen({ place }: ProfileScreenProps) {
  const code = codeIn(useParams().code ?? "");
  const { state } = useAuth();
  const mine = state.status === "signedIn" && state.me.code === code;
  return (
    <>
      <Toast page />
      {mine ? <MyProfile place={place} /> : <SomeonesProfile code={code} place={place} />}
    </>
  );
}
