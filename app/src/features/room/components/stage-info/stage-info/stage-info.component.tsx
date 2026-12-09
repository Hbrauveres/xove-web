import { useRef } from "react";
import { StageAlsoLive } from "../stage-also-live";
import { StageNowWatching } from "../stage-now-watching";
import { heardTalking } from "../../../utils/heard-talking.util";
import { useProfilePopup } from "./hooks/use-profile-popup.hook";
import { RoomProfilePopup } from "../../room/room-profile-popup";
import styles from "./stage-info.component.module.css";
import type { StageInfoProps } from "./types/stage-info.types";

/**
 * Under the stage, like YouTube's title row: who's on it at the left, the other streams at the right.
 * Who's on the stage opens their profile over the row, lined up with it; a chip at the right, under it.
 */
export function StageInfo({ sharers, stage, hearing, places, free, here, meTalking, meId }: StageInfoProps) {
  const { big, pick, swappedFor, toggleSwap } = stage;
  const row = useRef<HTMLDivElement>(null);
  // Who's on the stage: the face or the name, the popup opens in one place, over the row.
  const watching = useProfilePopup("above", row);
  const popup = useProfilePopup("below");
  const live = new Set(sharers.map((s) => s.person.id));
  const isLive = (code: string) => live.has(code);
  return (
    <div ref={row} className={styles.info}>
      <StageNowWatching
        sharer={big}
        talking={big ? heardTalking(big, hearing.hearOf(big.person.id), meTalking) : false}
        {...(here ? { others: here } : {})}
        onProfile={watching.open}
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
      {watching.opened && (
        <RoomProfilePopup
          opened={watching.opened}
          meId={meId}
          live={isLive(watching.opened.code)}
          onClose={watching.close}
        />
      )}
      {popup.opened && (
        <RoomProfilePopup opened={popup.opened} meId={meId} live={isLive(popup.opened.code)} onClose={popup.close} />
      )}
    </div>
  );
}
