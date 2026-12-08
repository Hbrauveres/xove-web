import { useCallback, useEffect, useRef } from "react";
import { GOOGLE_CHOOSER_URL } from "@services/xove-api-service";
import { useAuth } from "../stores/auth-store";
import type { SwitchAccount } from "../types/switch-account.types";
import { useGoogleSignIn } from "./use-google-sign-in.hook";

/**
 * "Use another account": opens Google's window with its account chooser, from the click itself (so
 * the browser lets it open). Another account picked: the page goes on as that person. The window
 * closed, Cancel, or a failure: the person is signed out, and the routes send them to the landing page.
 * The page stays as it is while the window is open.
 */
export function useSwitchAccount(): SwitchAccount {
  const { refresh, signOut } = useAuth();
  const phase = useRef<"off" | "asked" | "open">("off");
  const picked = useRef(false);
  const onDone = useCallback(() => {
    picked.current = true;
    void refresh().catch(() => undefined);
  }, [refresh]);
  const { state, start, cancel, show } = useGoogleSignIn(onDone);

  useEffect(() => {
    if (state.step === "waiting") {
      if (phase.current === "asked") phase.current = "open";
      return;
    }
    if (phase.current !== "open") return;
    phase.current = "off";
    if (picked.current) {
      picked.current = false;
      return;
    }
    void signOut();
  }, [state, signOut]);

  const switchAccount = useCallback(() => {
    phase.current = "asked";
    start(GOOGLE_CHOOSER_URL);
  }, [start]);

  return { state, switchAccount, cancel, show };
}
