import { Modal } from "@shared/components/modal";
import styles from "./profile-editor-card.component.module.css";
import type { ProfileEditorCardProps } from "./types/profile-editor-card.types";

/**
 * The picture's and the banner's editor, one card wherever it opens (workspace spec 0296): the banner edge to edge
 * at its top, the picture over its edge, the title, the tools, and its bottom row. In Set up your profile it takes
 * the step's place; over the profile it opens as a window of its own, the page dimmed behind it.
 */
export function ProfileEditorCard({
  title,
  place,
  top,
  face,
  children,
  actions,
  onCancel,
  onWheel,
}: ProfileEditorCardProps) {
  const card = (
    <section
      className={styles.card}
      aria-label={title}
      data-place={place}
      onWheel={place === "step" ? onWheel : undefined}
    >
      <div className={styles.top}>{top}</div>
      {face}
      <div className={styles.body}>
        <h2 className={styles.title}>{title}</h2>
        {children}
        {actions}
      </div>
    </section>
  );
  if (place === "step") return card;
  return (
    <Modal size="card" title={title} onCancel={onCancel} closeOutside onWheel={onWheel}>
      {card}
    </Modal>
  );
}
