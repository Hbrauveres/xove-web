import { useContext } from "react";
import type { Me } from "@services/xove-api-service";
import { AuthContext } from "./use-auth.hook";

/** The one signed in; null while nobody is, and outside the sign-in (a story, a lone test). */
export function useSignedInMe(): Me | null {
  const state = useContext(AuthContext)?.state;
  return state?.status === "signedIn" ? state.me : null;
}
