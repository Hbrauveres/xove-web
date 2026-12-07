import type { TabItem } from "@shared/types/tab-item.types";
import type { EditorTab } from "../../../types/banner-draft.types";

/** What the cover says on Image with no picture. */
export const NO_PICTURE = "No image yet";

/** Its two tabs, in words alone. */
export const EDITOR_TABS: TabItem<EditorTab>[] = [
  { key: "colours", label: "Colours" },
  { key: "image", label: "Image" },
];
