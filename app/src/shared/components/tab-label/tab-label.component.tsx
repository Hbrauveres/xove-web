import { Icon } from "@shared/components/icon";
import { LiveDot } from "@shared/components/live-dot";
import styles from "./tab-label.component.module.css";
import type { TabLabelProps } from "./types/tab-label.types";

/** What a tab says: its icon over its words, the count after them ("People 7"), the live dot. */
export function TabLabel({ tab, iconSize }: TabLabelProps) {
  return (
    <>
      {tab.icon && <Icon name={tab.icon} size={iconSize} />}
      {tab.label}
      {tab.count !== undefined && (
        <>
          {" "}
          <span className={styles.count}>{tab.count}</span>
        </>
      )}
      {tab.live && <LiveDot size="s" className={styles.dot} />}
    </>
  );
}
