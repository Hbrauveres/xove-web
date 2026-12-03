import { useCallback, useMemo, useState } from "react";
import type { PersonCode } from "@services/xove-api-service";
import type { OpenedProfile, PopupSide } from "../types/profile-popup.types";

/** One opener's profile popup: which profile is open, and from where. */
export function useProfilePopup(side: PopupSide) {
  const [opened, setOpened] = useState<OpenedProfile | null>(null);
  const open = useCallback((code: PersonCode, anchor: HTMLElement) => setOpened({ code, anchor, side }), [side]);
  const close = useCallback(() => setOpened(null), []);
  return useMemo(() => ({ opened, open, close }), [opened, open, close]);
}
