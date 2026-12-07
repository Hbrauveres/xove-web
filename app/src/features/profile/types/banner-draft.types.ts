import type { BannerLook } from "@services/xove-api-service";
import type { PaletteRoll, PartLocks } from "@shared/types/banner-palette.types";
import type { ImageSave } from "./image-editor.types";

/** The editor's two tabs: the one it's saved on says what the banner shows. */
export type EditorTab = "colours" | "image";

/** What the editor holds of the colours until Save: the tab, and the palette. The picture is the image editor's. */
export type BannerDraft = { tab: EditorTab; palette: PaletteRoll };

/** A lock's part, as a row or a dot asks for it. */
export type LockPart = keyof PartLocks;

/** One call of Save, in order: the picture's new photo or crop, then what shows with the colours. */
export type SaveStep = { kind: "image"; save: ImageSave } | { kind: "look"; look: BannerLook };
