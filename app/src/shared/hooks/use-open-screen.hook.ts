import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router";
import type { ScreenPlace } from "@shared/types/screen-state.types";
import { screenStateFrom } from "@shared/utils/underneath.util";

/**
 * Opens a screen (`/u/<code>`, `/admin`): from the room, over it, keeping the room underneath so the
 * call goes on, with the box it grows from when given; from a screen opened alone, alone.
 * Every opener goes through it.
 */
export function useOpenScreen(): (path: string, from?: ScreenPlace) => void {
  const location = useLocation();
  const navigate = useNavigate();
  return useCallback(
    (path: string, from?: ScreenPlace) => {
      const state = screenStateFrom(location, from);
      void navigate(path, state ? { state } : undefined);
    },
    [location, navigate],
  );
}
