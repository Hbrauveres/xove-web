import { useContext } from "react";
import { AuthContext } from "./use-auth.hook";

/** Whether the one signed in is an admin; no, while nobody is or outside the sign-in (a story, a lone test). */
export function useIsAdmin(): boolean {
  const state = useContext(AuthContext)?.state;
  return state?.status === "signedIn" && state.me.admin;
}
