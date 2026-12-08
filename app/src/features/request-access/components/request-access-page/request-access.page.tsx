import { Button } from "@shared/components/button";
import { Face } from "@shared/components/face";
import { GoogleWait } from "@shared/components/google-wait";
import { PageShell } from "@shared/components/page-shell";
import { PersonRow } from "@shared/components/person-row";
import { Wordmark } from "@shared/components/wordmark";
import { MARK_PAGE_PX } from "@shared/constants/mark.constants";
import { useSwitchAccount } from "@shared/hooks/use-switch-account.hook";
import { useAuth } from "@shared/stores/auth-store";
import { RequestAccessForm } from "../request-access-form";
import { RequestAccessWaiting } from "../request-access-waiting";
import styles from "./request-access.page.module.css";

/**
 * "You need access", like Google Drive's: ask once, then wait for the owner; or use another account,
 * picked in Google's window. An approval takes the person in at once: the tab's event stream says it.
 */
export function RequestAccessPage() {
  const { state, refresh } = useAuth();
  const other = useSwitchAccount();
  const me = state.status === "signedIn" ? state.me : null;

  if (!me) return null;

  return (
    <PageShell variant="form">
      <p className={styles.brand}>
        <Wordmark height={MARK_PAGE_PX} />
      </p>
      {me.status === "PENDING" ? (
        <RequestAccessWaiting />
      ) : (
        <RequestAccessForm declined={me.status === "DECLINED"} onSent={refresh} />
      )}
      <PersonRow
        className={styles.account}
        face={<Face name={me.name} photo={me.picture} size={32} />}
        label="Signed in as"
        name={me.email}
        end={
          <Button variant="quiet" onClick={other.switchAccount}>
            Use another account
          </Button>
        }
      />
      {other.state.step === "waiting" && <GoogleWait onShow={other.show} onCancel={other.cancel} />}
    </PageShell>
  );
}
