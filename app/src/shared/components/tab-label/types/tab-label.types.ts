import type { TabItem } from "@shared/types/tab-item.types";

export interface TabLabelProps {
  /** The tab it labels: its icon, words, count and whether it's live. */
  tab: TabItem<string>;
  /** Its icon's size, its tabs' own. */
  iconSize: number;
}
