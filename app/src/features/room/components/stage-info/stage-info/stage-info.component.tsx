import { StageAlsoLive } from "../stage-also-live";
import { StageNowWatching } from "../stage-now-watching";
import { useProfilePopup } from "../../../hooks/use-profile-popup.hook";
import { RoomProfilePopup } from "../../room/room-profile-popup";
import styles from "./stage-info.component.module.css";
import type { StageInfoProps } from "./types/stage-info.types";

/**
 * Under the stage, like YouTube's title row: who's on it at the left, the other streams at the right.
 * A name there opens that person's profile under it.
 */
export function StageInfo({ sharers, stage, hearing, places, free, watchers, here, meTalking, meId }: StageInfoProps) {
  const { big, pick, swappedFor, toggleSwap } = stage;
  const popup = useProfilePopup("below");
  return (
    <div className={styles.info}>
      <StageNowWatching
        sharer={big}
        talking={Boolean(big?.isMe && meTalking)}
        {...(watchers ? { watchers } : {})}
        {...(here ? { others: here } : {})}
        meId={meId}
        onProfile={popup.open}
      />
      <StageAlsoLive
        others={sharers.filter((s) => s !== big)}
        liveCount={places - free}
        places={places}
        free={free}
        onPick={pick}
        hearOf={hearing.hearOf}
        onHear={hearing.setHear}
        swappedOf={(id) => Boolean(swappedFor[id])}
        onSwap={toggleSwap}
        meTalking={meTalking}
        onProfile={popup.open}
      />
      {popup.opened && <RoomProfilePopup opened={popup.opened} meId={meId} onClose={popup.close} />}
    </div>
  );
}
