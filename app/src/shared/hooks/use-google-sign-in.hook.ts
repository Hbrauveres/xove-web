import { useCallback, useEffect, useMemo, useState } from "react";
import { CLOSED_CHECK_MS, signInWindow } from "@services/sign-in-window-service";
import type { GoogleSignIn, GoogleSignInState } from "../types/google-sign-in.types";

/**
 * Google's sign-in in its window: waiting while it's open, back when it closes or on Cancel;
 * `onDone` once Google signed in, a failure's code otherwise (who's signed in is asked again by the
 * auth store itself, on Google's answer). An answer that comes after Cancel
 * still counts: the person did sign in.
 */
export function useGoogleSignIn(onDone?: () => void): GoogleSignIn {
  const [state, setState] = useState<GoogleSignInState>({ step: "idle" });
  const waiting = state.step === "waiting";

  useEffect(
    () =>
      signInWindow.onAnswer((answer) => {
        if (answer.kind === "done") {
          setState({ step: "idle" });
          onDone?.();
        } else setState({ step: "failed", error: answer.error });
      }),
    [onDone],
  );

  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => {
      if (signInWindow.closed()) setState((now) => (now.step === "waiting" ? { step: "idle" } : now));
    }, CLOSED_CHECK_MS);
    return () => clearInterval(timer);
  }, [waiting]);

  const start = useCallback(
    (url: string) => {
      if (waiting) return;
      if (signInWindow.open(url) === "window") setState({ step: "waiting" });
    },
    [waiting],
  );
  const cancel = useCallback(() => {
    signInWindow.close();
    setState({ step: "idle" });
  }, []);
  const show = useCallback(() => signInWindow.show(), []);

  return useMemo(() => ({ state, start, cancel, show }), [state, start, cancel, show]);
}
