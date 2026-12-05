import type { BannerLook } from "@services/xove-api-service";
import type { PaletteRoll, PartLocks } from "@shared/types/banner-palette.types";

/** The editor's two tabs: the one it's saved on says what the banner shows. */
export type EditorTab = "colours" | "image";

/** What the editor holds until Save: the tab, the palette, and a new picture's crop or the kept one removed. */
export type BannerDraft = { tab: EditorTab; palette: PaletteRoll; crop: Blob | null; removed: boolean };

/** A lock's part, as a row or a dot asks for it. */
export type LockPart = keyof PartLocks;

/** One call of Save, in order: the new picture or its removal, then what shows with the colours. */
export type SaveStep = { kind: "upload"; crop: Blob } | { kind: "remove" } | { kind: "look"; look: BannerLook };
