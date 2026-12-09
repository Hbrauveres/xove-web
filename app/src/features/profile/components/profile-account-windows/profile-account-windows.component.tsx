import { BRAND_ICONS } from "@shared/constants/brand-icons.constants";
import { ACCOUNT_REMOVE_NOTE } from "../../constants/profile-words.constants";
import { ProfileAccountDialog } from "../profile-account-dialog";
import { ProfileRemoveQuestion } from "../profile-remove-question";
import type { ProfileAccountWindowsProps } from "./types/profile-account-windows.types";

/** What Find me on opens over the page: an account's dialog (or a new one's), or the question before one goes. */
export function ProfileAccountWindows({
  open,
  asking,
  taken,
  onClose,
  onDone,
  onRemove,
  onKeep,
}: ProfileAccountWindowsProps) {
  return (
    <>
      {open && (
        <ProfileAccountDialog account={open === "new" ? null : open} taken={taken} onClose={onClose} onDone={onDone} />
      )}
      {asking && (
        <ProfileRemoveQuestion
          question={`Remove ${BRAND_ICONS[asking.network].title}?`}
          note={ACCOUNT_REMOVE_NOTE}
          onConfirm={() => onRemove(asking)}
          onCancel={onKeep}
        />
      )}
    </>
  );
}
