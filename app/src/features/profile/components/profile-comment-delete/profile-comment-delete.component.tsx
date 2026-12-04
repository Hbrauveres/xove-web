import { Button } from "@shared/components/button";
import { Modal } from "@shared/components/modal";
import { deleteQuestion } from "./utils/delete-question.util";
import type { ProfileCommentDeleteProps } from "./types/profile-comment-delete.types";

/** Asks before a comment is deleted for good, saying when its replies go with it. */
export function ProfileCommentDelete({ replies, onConfirm, onCancel }: ProfileCommentDeleteProps) {
  return (
    <Modal
      title="Delete this comment?"
      size="sm"
      onCancel={onCancel}
      actions={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Delete
          </Button>
        </>
      }
    >
      <p>{deleteQuestion(replies)}</p>
    </Modal>
  );
}
