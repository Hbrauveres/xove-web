import type { MyMenuData } from "../../../../types/my-menu.types";

export type HeaderMySwitchesProps = Pick<MyMenuData, "isAdmin" | "ambilight" | "onAmbilightChange">;
