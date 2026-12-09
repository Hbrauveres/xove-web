import { useEffect, useId, useRef } from "react";
import { Panel } from "@shared/components/panel";
import { useFloating } from "@shared/stores/floating-store";
import styles from "./dropdown.component.module.css";
import type { DropdownProps } from "./types/dropdown.types";
import { useKeptInside } from "./hooks/use-kept-inside.hook";
import { useMenuArrows } from "./hooks/use-menu-arrows.hook";
import { useRoll } from "./hooks/use-roll.hook";
import { takeFocus } from "./utils/take-focus.util";

/**
 * The room's floating panel: one piece of glass, its sections parted by a hairline, that
 * unrolls downward and rolls back up. It's one floating thing, opened by its button: a press outside,
 * Escape or another opening closes it.
 */
export function Dropdown({
  open,
  onClose,
  anchor,
  label,
  role = "dialog",
  align = "end",
  up = false,
  className,
  width,
  grow = "down",
  children,
}: DropdownProps) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const { mounted, rolledOut } = useRoll(open);
  useFloating({ open, kind: "opened", close: onClose, area: () => panel.current, anchor: () => anchor.current });

  // Opening: take the focus.
  useEffect(() => {
    if (!open) return;
    takeFocus(panel.current, role);
  }, [open, role]);

  useMenuArrows(panel, open && role === "menu");
  useKeptInside(panel, mounted && align === "middle");

  if (!mounted) return null;
  const corner = grow === "corner";
  const track = rolledOut ? "1fr" : "0fr";
  return (
    <div
      ref={panel}
      id={id}
      role={role}
      aria-label={label}
      tabIndex={-1}
      className={[styles.panel, styles[align], up && styles.up, className].filter(Boolean).join(" ")}
      // The roll is the height only: a clip, fade or filter here would stop the glass's blur.
      style={{ gridTemplateRows: track, gridTemplateColumns: corner ? track : undefined, width }}
      data-rolled={rolledOut ? "out" : "up"}
      data-grow={grow}
    >
      <Panel className={styles.glass}>
        {corner ? (
          // Its whole width while the glass grows around it, so its rows never reflow.
          <div className={styles.cornerContent} style={{ width }} data-corner-content>
            {children}
          </div>
        ) : (
          children
        )}
      </Panel>
    </div>
  );
}
