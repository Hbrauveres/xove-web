import { useCallback, useEffect, useMemo } from "react";
import { signInWindow } from "@services/sign-in-window-service";
import { api } from "@services/xove-api-service";
import type { AuthProviderProps } from "./types/auth.types";
import { AuthContext } from "./hooks/use-auth.hook";
import { useWhoCheck } from "./hooks/use-who-check.hook";
import { useAuthEvents } from "./hooks/use-auth-events.hook";
import { checkOutcome } from "./utils/check-outcome.util";

/**
 * Asks the API who is signed in when the page opens (trying again while it can't be reached) and
 * whenever `refresh` is called or Google's window signed someone in; then follows the tab's event stream
 * while someone is signed in.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const { state, settle, retry, update } = useWhoCheck();

  const refresh = useCallback(async () => {
    try {
      const me = await api.me();
      settle({ status: "signedIn", me });
    } catch (error) {
      // Only "nobody is signed in" signs out; any other failure leaves who's signed in as it was.
      if (checkOutcome(error) === "signedOut") settle({ status: "signedOut" });
      else throw error;
    }
  }, [settle]);
  // A refused stream: asked again, and a failure to reach the API changes nothing.
  const checkAgain = useCallback(() => void refresh().catch(() => undefined), [refresh]);
  useAuthEvents(state.status === "signedIn" ? state.me.code : null, update, checkAgain);
  // Signed in through Google's window: asked again, whichever page the tab is on by then.
  useEffect(() => signInWindow.onAnswer((answer) => answer.kind === "done" && checkAgain()), [checkAgain]);

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      settle({ status: "signedOut" });
    }
  }, [settle]);

  const confirm = useCallback(async () => {
    await api.confirmMe();
    await refresh();
  }, [refresh]);

  const setUp = useCallback(
    async (name: string) => {
      await api.setUpMe(name);
      await refresh();
    },
    [refresh],
  );

  const value = useMemo(
    () => ({ state, refresh, signOut, confirm, setUp, retry }),
    [state, refresh, signOut, confirm, setUp, retry],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
