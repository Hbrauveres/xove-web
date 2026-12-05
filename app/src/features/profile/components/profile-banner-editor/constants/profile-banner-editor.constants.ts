import type { TabItem } from "@shared/types/tab-item.types";
import type { EditorTab } from "../../../types/banner-draft.types";

/** The editor's words. */
export const EDITOR_COPY = {
  title: "Your banner",
  cancel: "Cancel",
  save: "Save",
  saving: "Saving…",
  use: "Use this picture",
  noPicture: "No picture yet",
} as const;

/** Its two tabs, in words alone. */
export const EDITOR_TABS: TabItem<EditorTab>[] = [
  { key: "colours", label: "Colours" },
  { key: "image", label: "Image" },
];
