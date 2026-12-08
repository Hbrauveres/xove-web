import { useState } from "react";
import { api } from "@services/xove-api-service";
import { EntryCard } from "@shared/components/entry-card";
import { EntryCardFoot } from "@shared/components/entry-card-foot";
import { EntryShell } from "@shared/components/entry-shell";
import { GoogleMark } from "@shared/components/google-mark";
import { GoogleWait } from "@shared/components/google-wait";
import { ProfileBanner } from "@shared/components/profile-banner";
import { useSwitchAccount } from "@shared/hooks/use-switch-account.hook";
import { useAuth } from "@shared/stores/auth-store";
import { hueOf } from "@shared/utils/person-colour.util";
import { IsThisYouPerson } from "../is-this-you-person";
import { IS_THIS_YOU_LINKS } from "./constants/is-this-you.constants";
import styles from "./is-this-you.page.module.css";

/**
 * "Is this you?": the person's Xovê profile as it is now (banner and its glow, picture, name, code)
 * and their Google email. Continue goes in; Use another account signs out and opens Google's chooser.
 */
export function IsThisYouPage() {
  const { state, refresh } = useAuth();
  const other = useSwitchAccount();
  const [going, setGoing] = useState(false);
  const me = state.status === "signedIn" ? state.me : null;
  if (!me) return null;

  const banner = {
    banner: me.banner ?? null,
    colours: me.bannerColours,
    shows: me.bannerShows,
    code: me.code,
    hue: hueOf(me.code),
  };
  const go = async () => {
    setGoing(true);
    try {
      await api.confirmMe();
      await refresh();
    } finally {
      setGoing(false);
    }
  };

  return (
    <EntryShell layout="card" links={IS_THIS_YOU_LINKS}>
      <EntryCard
        label="Is this you?"
        behind={
          <div className={styles.glow} aria-hidden="true">
            <ProfileBanner size="fill" {...banner} />
          </div>
        }
        top={
          <div className={styles.top} aria-hidden="true">
            <ProfileBanner size="fill" {...banner} />
          </div>
        }
      >
        <IsThisYouPerson name={me.name} code={me.code} picture={me.picture} />
        <h1 className={styles.title}>Is this you?</h1>
        <p className={styles.email}>
          <GoogleMark size={14} label="Google" />
          <span className={styles.address}>{me.email}</span>
        </p>
        <button type="button" className={styles.go} disabled={going} onClick={() => void go()}>
          Continue as {me.name.split(" ")[0]}
        </button>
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
