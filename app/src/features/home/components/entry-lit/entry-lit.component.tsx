import type { EntryLitProps } from "./types/entry-lit.types";
import styles from "./entry-lit.component.module.css";

/** Something lit on the landing page, flickering now and then like a neon sign, on its own beat. */
export function EntryLit({ beat, children }: EntryLitProps) {
  return <span className={`${styles.lit} ${styles[beat]}`}>{children}</span>;
}
