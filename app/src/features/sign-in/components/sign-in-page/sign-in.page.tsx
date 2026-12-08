import { Link, useSearchParams } from "react-router";
import { GOOGLE_WINDOW_URL } from "@services/xove-api-service";
import { EntryCard } from "@shared/components/entry-card";
import { EntryMark } from "@shared/components/entry-mark";
import { EntryShell } from "@shared/components/entry-shell";
import { ErrorNotice } from "@shared/components/error-notice";
import { GoogleMark } from "@shared/components/google-mark";
import { GoogleWait } from "@shared/components/google-wait";
import { useGoogleSignIn } from "@shared/hooks/use-google-sign-in.hook";
import { useAuth } from "@shared/stores/auth-store";
import { SIGN_IN_LINKS, SIGN_IN_WORDS } from "./constants/sign-in-pages.constants";
import type { SignInPageProps } from "./types/sign-in-page.types";
import { signInError } from "./utils/sign-in-error.util";
import styles from "./sign-in.page.module.css";

/**
 * Sign in, or Create your account: one card, Google only. Google opens in its window and the page
 * dims until it's done; signed in, the page asks who it is and the routes send the person on.
 */
export function SignInPage({ kind }: SignInPageProps) {
  const words = SIGN_IN_WORDS[kind];
  const { refresh } = useAuth();
  const google = useGoogleSignIn(refresh);
  const [params] = useSearchParams();
  const waiting = google.state.step === "waiting";
  const error = signInError(google.state.step === "failed" ? google.state.error : params.get("error"));

  return (
    <EntryShell layout="card" links={SIGN_IN_LINKS}>
      <EntryCard label={words.title}>
        <span className={styles.mark}>
          <EntryMark />
        </span>
        <h1 className={styles.title}>{words.title}</h1>
        <p className={styles.lede}>{words.lede}</p>
        {error && <ErrorNotice>{error}</ErrorNotice>}
        <span className={styles.label}>Continue with</span>
        <button
          type="button"
          className={styles.google}
          disabled={waiting}
          onClick={() => google.start(GOOGLE_WINDOW_URL)}
        >
          <GoogleMark size={18} />
          <span>{waiting ? "Waiting for Google…" : "Google"}</span>
        </button>
        <div className={styles.sep} />
        <p className={styles.foot}>
          {words.other.question}{" "}
          <Link to={words.other.to} className={styles.link}>
            {words.other.link}
          </Link>
        </p>
      </EntryCard>
      {waiting && <GoogleWait onShow={google.show} onCancel={google.cancel} />}
    </EntryShell>
  );
}
