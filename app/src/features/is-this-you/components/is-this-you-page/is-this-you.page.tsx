import { useState } from "react";
import { EntryCard } from "@shared/components/entry-card";
import { EntryCardFoot } from "@shared/components/entry-card-foot";
import { EntryGlow } from "@shared/components/entry-glow";
import { EntryPerson } from "@shared/components/entry-person";
import { EntryShell } from "@shared/components/entry-shell";
import { GoogleMark } from "@shared/components/google-mark";
import { GoogleWait } from "@shared/components/google-wait";
import { ProfileBanner } from "@shared/components/profile-banner";
import { useSwitchAccount } from "@shared/hooks/use-switch-account.hook";
import { useAuth } from "@shared/stores/auth-store";
import { bannerSource } from "@shared/utils/banner-source.util";
import { IS_THIS_YOU_LINKS } from "./constants/is-this-you.constants";
import styles from "./is-this-you.page.module.css";
import { Button } from "@shared/components/button";
import { firstName } from "./utils/is-this-you.util";

/**
 * "Is this you?": the person's Xovê profile as it is now (banner and its glow, the round picture, name, code)
 * and their Google email. Continue goes in; Use another account opens Google's chooser.
 */
export function IsThisYouPage() {
  const { state, confirm } = useAuth();
  const other = useSwitchAccount();
  const [going, setGoing] = useState(false);
  const me = state.status === "signedIn" ? state.me : null;
  if (!me) return null;

  const banner = bannerSource(me);
  // A failure leaves Continue to press again.
  const go = () => {
    setGoing(true);
    confirm()
      .catch(() => undefined)
      .finally(() => setGoing(false));
  };

  return (
    <EntryShell layout="card" links={IS_THIS_YOU_LINKS}>
      <EntryCard
        label="Is this you?"
        behind={
          <EntryGlow>
            <ProfileBanner size="fill" {...banner} />
          </EntryGlow>
        }
        top={
          <div className={styles.top} aria-hidden="true">
            <ProfileBanner size="fill" {...banner} />
          </div>
        }
      >
        <div className={styles.who}>
          <EntryPerson name={me.name} code={me.code} picture={me.picture} />
        </div>
        <h1 className={styles.title}>Is this you?</h1>
        <p className={styles.email}>
          <GoogleMark size={14} label="Google" />
          <span className={styles.address}>{me.email}</span>
        </p>
        <Button variant="entry" disabled={going} onClick={go}>
          Continue as {firstName(me.name)}
        </Button>
        <EntryCardFoot
          question="Not you?"
          action={{ label: "Use another account", onClick: other.switchAccount }}
          centred
        />
      </EntryCard>
      {other.state.step === "waiting" && <GoogleWait onShow={other.show} onCancel={other.cancel} />}
    </EntryShell>
  );
}
