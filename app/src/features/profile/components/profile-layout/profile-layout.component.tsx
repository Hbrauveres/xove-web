import styles from "./profile-layout.component.module.css";
import type { ProfileLayoutProps } from "./types/profile-layout.types";

/**
 * A profile page's frame: the banner, the picture over its bottom left, the name beside it and
 * the actions at the right; then About on the left and "Find me on" on the right. Edit mode keeps
 * it, each piece turned into its control, with one footer.
 */
export function ProfileLayout({ label, banner, face, name, actions, about, accounts, foot }: ProfileLayoutProps) {
  return (
    <article className={styles.profile} aria-label={label}>
      {banner}
      <div className={styles.head}>
        <span className={styles.face}>{face}</span>
        <div className={styles.name}>{name}</div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      <div className={styles.columns}>
        <div className={styles.column}>{about}</div>
        <div className={styles.column}>{accounts}</div>
      </div>
      {foot && <div className={styles.foot}>{foot}</div>}
    </article>
  );
}
