import { PersonName } from "@shared/components/person-name";
import { Tooltip } from "@shared/components/tooltip";
import { LiveBadge } from "@shared/components/live-badge";
import { Face } from "@shared/components/face";
import { useElapsed } from "./hooks/use-elapsed.hook";
import { MAX_AVATARS } from "../../../constants/avatars.constants";
import styles from "./stage-now-watching.component.module.css";
import type { StageNowWatchingProps } from "./types/stage-now-watching.types";
import { whatOf } from "./utils/what-of.util";
import { whoIsHere } from "./utils/who-is-here.util";
import type { MouseEvent } from "react";
import { StageWatchersPill } from "../stage-watchers-pill";

/**
 * The left of the info row: who is on the stage, LIVE, what they share,
 * for how long and who's watching, like YouTube's title row. Or, with nobody live, an
 * invitation with who's here.
 */
export function StageNowWatching(props: StageNowWatchingProps) {
  const { sharer, watchers = [], others = [], talking, meId, onProfile, onWatcherProfile } = props;
  const elapsed = useElapsed(sharer?.since ?? null);
  if (!sharer) {
    return (
      <div className={styles.now}>
        {/* An empty circle where the live person's photo goes. */}
        <span className={`${styles.nobody} ${styles.nobodyBig}`} aria-hidden="true" />
        <div className={styles.text}>
          <h2 className={styles.name}>Nobody is sharing yet</h2>
          <p className={styles.meta}>
            {others.length > 0 && (
              <span className={styles.row}>
                {others.slice(0, MAX_AVATARS).map((p) => (
                  <span key={p.id} data-here className={styles.face}>
                    <Face name={p.name} hue={p.hue} size={22} />
                  </span>
                ))}
              </span>
            )}
            <span className={styles.here}>{whoIsHere(others.map((p) => p.name))}</span>
          </p>
        </div>
      </div>
    );
  }
  const name = sharer.isMe ? "You" : sharer.person.name;
  const showProfile = (e: MouseEvent<HTMLElement>) => onProfile(sharer.person.id, e.currentTarget);
  return (
    <div className={styles.now}>
      {/* The face is the name's twin for the pointer; the keyboard and screen readers use the name. */}
      <button type="button" className={styles.faceButton} tabIndex={-1} aria-hidden="true" onClick={showProfile}>
        <Face
          name={sharer.person.name}
          hue={sharer.person.hue}
          photo={sharer.person.picture}
          size={52}
          onAir
          ring="inside"
          talking={talking}
        />
      </button>
      <div className={styles.text}>
        <h2 className={styles.name}>
          <Tooltip text={name} cutOnly>
            <button type="button" className={styles.nameButton} aria-haspopup="dialog" onClick={showProfile}>
              <PersonName name={name} tip={false} />
            </button>
          </Tooltip>
        </h2>
        <p className={styles.meta}>
          <LiveBadge variant="stage" />
          <span>{whatOf(sharer)}</span>
          <span className={styles.elapsed}>{elapsed}</span>
          {watchers.length > 0 && (
            <StageWatchersPill watchers={watchers} sharerName={name} meId={meId} onProfile={onWatcherProfile} />
          )}
        </p>
      </div>
    </div>
  );
}
