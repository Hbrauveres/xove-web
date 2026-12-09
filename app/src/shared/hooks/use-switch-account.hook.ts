import { useCallback, useEffect, useMemo, useRef } from "react";
import { api, GOOGLE_CHOOSER_URL } from "@services/xove-api-service";
import { useAuth } from "../stores/auth-store";
import type { SwitchAccount, SwitchPhase } from "../types/switch-account.types";
import { useGoogleSignIn } from "./use-google-sign-in.hook";

/**
 * "Use another account": opens Google's window with its account chooser, from the click itself (so
 * the browser lets it open), while the person stays signed in. Another account picked: the page goes
 * on as that person (the auth store asks who's signed in on Google's answer). The window closed,
 * Cancel, or a failure: the person is signed out, and the routes send them to the landing page. A
 * close seen before the answer arrives is checked against who the API says is signed in.
 */
export function useSwitchAccount(): SwitchAccount {
  const { state: auth, signOut, refresh } = useAuth();
  const phase = useRef<SwitchPhase>("off");
  const picked = useRef(false);
  const before = useRef<string | null>(null);
  const onDone = useCallback(() => {
    picked.current = true;
  }, []);
  const { state, start, cancel, show } = useGoogleSignIn(onDone);

  useEffect(() => {
    if (state.step === "waiting") {
      if (phase.current === "asked") phase.current = "open";
      return;
    }
    if (phase.current !== "open") return;
    phase.current = "off";
    void (async () => {
      const now = await api.me().catch(() => null);
      const changed = now !== null && now.code !== before.current;
      if (picked.current || changed) {
        picked.current = false;
        if (changed) await refresh().catch(() => undefined);
        return;
      }
      await signOut();
    })();
  }, [state, signOut, refresh]);

  const code = auth.status === "signedIn" ? auth.me.code : null;
  const switchAccount = useCallback(() => {
    phase.current = "asked";
    picked.current = false;
    before.current = code;
    start(GOOGLE_CHOOSER_URL);
  }, [start, code]);

  return useMemo(() => ({ state, switchAccount, cancel, show }), [state, switchAccount, cancel, show]);
}
