import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { Modal } from "@shared/components/modal";
import { floatingStore } from "@shared/stores/floating-store";
import { reducedMotion } from "@shared/utils/reduced-motion.util";
import { placeOf } from "@shared/utils/underneath.util";
import type { ScreenLayerProps } from "./types/screen-layer.types";
import { GROW_MS, growFrames } from "./utils/grow.util";

/**
 * A screen over the room: the shared Modal's layer, the room dimmed and still playing
 * behind it. Back (the arrow, Esc, the browser's) goes one step through the history. Opened from a
 * popup, it grows from the popup's box. A stage in fullscreen leaves it first: a layer can't show
 * inside it. Whatever floated over the room (a menu, a popup) closes first.
 */
export function ScreenLayer({ title, barTitle, children }: ScreenLayerProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const layer = useRef<HTMLDialogElement>(null);
  const from = placeOf(location.state);

  // Nothing of the room's stays open under it: the next Escape is the layer's own.
  useEffect(() => {
    floatingStore.closeAll();
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => undefined);
  }, []);

  // Once, as it opens: grow from the popup it came from.
  const grewFrom = useRef(from);
  useEffect(() => {
    const shown = layer.current;
    const start = grewFrom.current;
    if (!shown || !start || reducedMotion() || typeof shown.animate !== "function") return;
    const box = shown.getBoundingClientRect();
    const to = { left: box.left, top: box.top, width: box.width, height: box.height };
    shown.animate(growFrames(start, to), { duration: GROW_MS, easing: "ease-out" });
  }, []);

  return (
    <Modal ref={layer} size="layer" title={title} barTitle={barTitle} onCancel={() => void navigate(-1)}>
      {children}
    </Modal>
  );
}
