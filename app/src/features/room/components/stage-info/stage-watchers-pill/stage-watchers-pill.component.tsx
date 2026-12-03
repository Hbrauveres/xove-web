import { useRef, useState } from "react";
import { Face } from "@shared/components/face";
import { StatPill } from "@shared/components/stat-pill";
import { MAX_AVATARS } from "../../../constants/avatars.constants";
import { StageWatchersList } from "../stage-watchers-list";
import styles from "./stage-watchers-pill.component.module.css";
import type { StageWatchersPillProps } from "./types/stage-watchers-pill.types";

/**
 * Who's watching: a small dot apart, their avatars side by side and how many. It opens the list of
 * everyone watching, over the row it's in (placed by the row, so the line's cut never hides it).
 */
export function StageWatchersPill({ watchers, sharerName, meId, onProfile }: StageWatchersPillProps) {
  const [open, setOpen] = useState(false);
  const pill = useRef<HTMLSpanElement>(null);
  return (
    <span ref={pill} className={styles.watchers}>
      <button
        type="button"
        className={styles.button}
        aria-label={`${watchers.length} watching`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <StatPill
          lead={watchers.slice(0, MAX_AVATARS).map((p) => (
            <span key={p.id} data-watcher className={styles.face}>
              <Face name={p.name} hue={p.hue} photo={p.picture} size={20} />
            </span>
          ))}
          count={watchers.length}
          unit="watching"
        />
      </button>
      <StageWatchersList
        open={open}
        onClose={() => setOpen(false)}
        anchor={pill}
        sharerName={sharerName}
        watchers={watchers}
        meId={meId}
        onProfile={onProfile}
      />
    </span>
  );
}
