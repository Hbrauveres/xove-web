import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FPS, type StreamKind, type StreamSettings } from "@services/xove-api-service";
import { loadAllStreamSettings, saveStreamSettings } from "@services/preferences-service";
import { SettingsQueue } from "../../../../../services/settings-queue-service";
import type { StreamSettingsInputs } from "../types/stream-settings.types";

/**
 * How I send my screen and my camera, remembered. While live, a new quality or mode applies at
 * once: to the video right away, and to the API, which tells every viewer's app. Changes go one
 * after another; a refused one puts the last accepted settings back.
 */
export function useStreamSettings(inputs: StreamSettingsInputs) {
  const { live, publishing, applySettings, changeAtApi, register, cardGaveUp } = inputs;
  const [prefs, setPrefsState] = useState(loadAllStreamSettings);
  const [queue] = useState(() => new SettingsQueue(prefs));

  const remember = useCallback((kind: StreamKind, settings: StreamSettings) => {
    setPrefsState((prev) => ({ ...prev, [kind]: settings }));
    saveStreamSettings(kind, settings);
  }, []);

  const setPrefs = useCallback(
    (kind: StreamKind, next: StreamSettings) => {
      remember(kind, next);
      if (!(live[kind] && publishing[kind])) return;
      void queue
        .change(
          kind,
          next,
          async (settings) => {
            const moved = await applySettings(kind, settings);
            if (!moved) return changeAtApi(kind, settings);
            // Sent another way, on another track: the API takes the new one before the old one goes.
            const accepted = await register(kind, moved.connection, settings).catch(() => false);
            await moved.finish(accepted);
            return accepted;
          },
          async (back) => {
            const moved = await applySettings(kind, back);
            if (moved) await moved.finish(await register(kind, moved.connection, back).catch(() => false));
            remember(kind, back);
          },
        )
        .catch(() => {
          /* A change that failed on its way: the next one goes on; the settings shown stay mine. */
        });
    },
    [live, publishing, applySettings, changeAtApi, register, queue, remember],
  );

  // The graphics card stopped keeping up: 30 fps, which VP9 sends.
  const handled = useRef(cardGaveUp);
  useEffect(() => {
    const before = handled.current;
    handled.current = cardGaveUp;
    // Only a new time counts: the number starts over when the room is joined again.
    if (cardGaveUp > before) setPrefs("screen", { ...prefs.screen, fps: FPS.standard });
  }, [cardGaveUp, prefs.screen, setPrefs]);

  return useMemo(() => ({ prefs, setPrefs, queue }), [prefs, setPrefs, queue]);
}
