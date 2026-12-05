import { Button } from "@shared/components/button";
import { Modal } from "@shared/components/modal";
import { ACCOUNT_REMOVE_NOTE } from "../../constants/profile-words.constants";
import type { ProfileRemoveQuestionProps } from "./types/profile-remove-question.types";

/** Asks before one of my accounts goes from my profile: Keep, or Remove. */
export function ProfileRemoveQuestion({ what, onConfirm, onCancel }: ProfileRemoveQuestionProps) {
  return (
    <Modal
      title={`Remove ${what}?`}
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
      <p>{ACCOUNT_REMOVE_NOTE}</p>
    </Modal>
  );
}
