import { useEffect } from "react";
import { Navigate, useSearchParams } from "react-router";
import { signInWindow } from "@services/sign-in-window-service";

/**
 * Where Google's sign-in comes back to. In Google's window: tells the page underneath how it went,
 * and closes. In a tab (the browser blocked the window): goes on, to Sign in with the error if any.
 */
export function SignedInPage() {
  const [params] = useSearchParams();
  const error = params.get("error");
  const inWindow = signInWindow.isThisTheWindow();

  useEffect(() => {
    if (!inWindow) return;
    signInWindow.tell(error ? { kind: "failed", error } : { kind: "done" });
    signInWindow.closeThisWindow();
  }, [inWindow, error]);

  if (inWindow) return null;
  return <Navigate to={error ? `/sign-in?error=${encodeURIComponent(error)}` : "/"} replace />;
}
