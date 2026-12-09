import { type PointerEvent, type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { reducedMotion } from "@shared/utils/reduced-motion.util";
import { SETTLE_MS, STILL } from "../constants/profile-account-list.constants";
import type { RowShift } from "../../../types/row-shift.types";
import type { RowDrag } from "../types/row-drag.types";
import { landingOf, slideBy } from "../utils/row-slide.util";

/**
 * A row dragged in a list, moving: held, it follows the pointer; the rows between its place and where it
 * would land slide aside, from the rows' edges measured when it was picked up. Dropped, it glides into its
 * place, then the move is passed up and every row is put in its new place at once, so nothing jumps.
 */
export function useRowDrag(list: RefObject<HTMLOListElement | null>, onDrop: (from: number, to: number) => void) {
  const drag = useRef<RowDrag | null>(null);
  const [shown, setShown] = useState<RowDrag | null>(null);
  const [snap, setSnap] = useState(false);
  const settle = useRef(0);
  useEffect(() => () => window.clearTimeout(settle.current), []);
  const put = useCallback((next: RowDrag | null) => {
    drag.current = next;
    setShown(next);
  }, []);
  const onPointerDown = useCallback(
    (index: number) => (e: PointerEvent<HTMLElement>) => {
      if (drag.current?.settling) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      const rows = [...(list.current?.children ?? [])].map((r) => r.getBoundingClientRect());
      put({ from: index, to: index, start: e.clientY, dy: 0, settling: false, rows });
    },
    [list, put],
  );
  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d || d.settling) return;
      const dy = e.clientY - d.start;
      put({ ...d, dy, to: landingOf(d.rows, d.from, dy) });
    },
    [put],
  );
  const onPointerUp = useCallback(() => {
    const d = drag.current;
    if (!d || d.settling) return;
    if (d.to === d.from) return put(null);
    put({ ...d, settling: true });
    settle.current = window.setTimeout(
      () => {
        setSnap(true);
        put(null);
        onDrop(d.from, d.to);
        window.requestAnimationFrame(() => setSnap(false));
      },
      reducedMotion() ? 0 : SETTLE_MS,
    );
  }, [put, onDrop]);
  const shiftOf = useCallback(
    (row: number): RowShift => {
      if (!shown) return snap ? { ...STILL, snap } : STILL;
      const tops = shown.rows.map((r) => r.top);
      const held = row === shown.from && !shown.settling;
      if (held) return { ...STILL, y: shown.dy, held };
      const settling = row === shown.from;
      return { ...STILL, y: slideBy(tops, shown.from, shown.to, row), settling };
    },
    [shown, snap],
  );
  return useMemo(
    () => ({ onPointerDown, onPointerMove, onPointerUp, shiftOf }),
    [onPointerDown, onPointerMove, onPointerUp, shiftOf],
  );
}
