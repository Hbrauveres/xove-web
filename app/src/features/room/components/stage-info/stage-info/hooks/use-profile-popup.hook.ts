import { type RefObject, useCallback, useMemo, useState } from "react";
import type { PersonCode } from "@services/xove-api-service";
import type { OpenedProfile, PopupSide } from "../../../../types/profile-popup.types";

/**
 * One opener's profile popup: which profile is open, and from where. With `lineUp`, it's placed by
 * that element whatever was pressed (the stage's info row), so it opens in one place.
 */
export function useProfilePopup(side: PopupSide, lineUp?: RefObject<HTMLElement | null>) {
  const [opened, setOpened] = useState<OpenedProfile | null>(null);
  const open = useCallback(
    (code: PersonCode, anchor: HTMLElement) =>
      setOpened(lineUp?.current ? { code, anchor, side, lineUp: lineUp.current } : { code, anchor, side }),
    [side, lineUp],
  );
  const close = useCallback(() => setOpened(null), []);
  return useMemo(() => ({ opened, open, close }), [opened, open, close]);
}
