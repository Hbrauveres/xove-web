import { useRef } from "react";
import { Dropdown } from "@shared/components/dropdown";
import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { PanelSection } from "@shared/components/panel-section";
import { Tooltip } from "@shared/components/tooltip";
import { useNow } from "@shared/hooks/use-now.hook";
import { ACTIVITY_TICK_MS } from "../../../constants/activity.constants";
import { HeaderActivityList } from "../header-activity-list";
import styles from "./header-bell.component.module.css";
import { useActivitySeen } from "./hooks/use-activity-seen.hook";
import type { HeaderBellProps } from "./types/header-bell.types";
import { bellLabel } from "./utils/bell-label.util";
import { latestActivity } from "./utils/latest-activity.util";

/**
 * The bell: what happened in the room. It counts what's new since I last looked, and opens the
 * list. While the connection is down, it turns yellow and says so.
 */
export function HeaderBell({ events, people, meId, connection, isLive, watching, onWatch }: HeaderBellProps) {
  const anchor = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const now = useNow(ACTIVITY_TICK_MS);
  const { open, fresh, newWhenOpened, toggle, close } = useActivitySeen(events);
  const latest = latestActivity(events, people, meId, now);
  const reconnecting = connection === "reconnecting";
  const label = bellLabel(reconnecting, latest, fresh);

  return (
    <div ref={anchor} className={styles.wrap}>
      <Tooltip text={label} hidden={open}>
        <IconButton
          ref={button}
          variant="header"
          className={reconnecting ? styles.warn : undefined}
          aria-label={label}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={toggle}
        >
          <Icon name="bell" size={18} />
          {fresh > 0 && !reconnecting && (
            <span className={styles.badge} aria-hidden="true">
              {fresh}
            </span>
          )}
        </IconButton>
      </Tooltip>

      <Dropdown open={open} label="Activity" anchor={anchor} onClose={close} align="middle">
        <PanelSection scroll>
          <HeaderActivityList
            events={events}
            people={people}
            meId={meId}
            unseen={newWhenOpened}
            isLive={isLive}
            watching={watching}
            onWatch={(personId, kind) => {
              onWatch(personId, kind);
              // The list closes; the keyboard stays on the bell.
              close();
              button.current?.focus();
            }}
          />
        </PanelSection>
      </Dropdown>
    </div>
  );
}
