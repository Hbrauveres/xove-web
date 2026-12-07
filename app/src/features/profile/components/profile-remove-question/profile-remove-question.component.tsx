import { Button } from "@shared/components/button";
import { Modal } from "@shared/components/modal";
import type { ProfileRemoveQuestionProps } from "./types/profile-remove-question.types";

/** Asks before something goes from my profile (an account, an image), in front of what's open: Keep, or Remove. */
export function ProfileRemoveQuestion({ question, note, onConfirm, onCancel }: ProfileRemoveQuestionProps) {
  return (
    <Modal
      title={question}
      size="sm"
      onCancel={onCancel}
      actions={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Keep
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Remove
          </Button>
        </>
      }
    >
      {note && <p>{note}</p>}
    </Modal>
  );
}
