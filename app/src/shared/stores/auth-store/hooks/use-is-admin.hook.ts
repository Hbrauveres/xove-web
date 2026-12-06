import { useSignedInMe } from "./use-signed-in-me.hook";

/** Whether the one signed in is an admin; no, while nobody is or outside the sign-in (a story, a lone test). */
export function useIsAdmin(): boolean {
  return useSignedInMe()?.admin ?? false;
}
