import { useEffect, useId, useRef } from "react";
import { rem } from "@shared/utils/rem.util";
import { Panel } from "@shared/components/panel";
import { useFloating } from "@shared/stores/floating-store";
import styles from "./dropdown.component.module.css";
import type { DropdownProps } from "./types/dropdown.types";
import { useMenuArrows } from "./hooks/use-menu-arrows.hook";
import { useRoll } from "./hooks/use-roll.hook";
import { rollProps } from "./utils/roll-props.util";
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

  if (!mounted) return null;
  return (
    <div
      ref={panel}
      id={id}
      role={role}
      aria-label={label}
      tabIndex={-1}
      className={[styles.panel, styles[align], up && styles.up, className].filter(Boolean).join(" ")}
      // The roll is the grid's tracks only (its height, and its width from a corner): a clip, fade or
      // filter here would stop the glass's blur.
      {...rollProps(grow, rolledOut, width)}
    >
      <Panel className={styles.glass}>
        {grow === "corner" ? (
          // Its whole width while the glass grows around it, so its rows never reflow.
          <div className={styles.content} style={{ width: width === undefined ? undefined : rem(width) }} data-content>
            {children}
          </div>
        ) : (
          children
        )}
      </Panel>
    </div>
  );
}
