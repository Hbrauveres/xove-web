import { Button } from "@shared/components/button";
import { Field } from "@shared/components/field";
import { Modal } from "@shared/components/modal";
import { BRAND_ICONS } from "@shared/constants/brand-icons.constants";
import { HANDLE_MAX } from "../../constants/profile-rules.constants";
import { seenLength } from "../../utils/name-check.util";
import { ProfileNetworkPicker } from "../profile-network-picker";
import { useAccountForm } from "./hooks/use-account-form.hook";
import type { ProfileAccountDialogProps } from "./types/profile-account-dialog.types";

/**
 * Adding an account (or changing one): pick the network (one already added is greyed), then your
 * name there and an optional https link. Add puts it in the list; the page's Save keeps it.
 */
export function ProfileAccountDialog({ account, taken, onClose, onDone }: ProfileAccountDialogProps) {
  const form = useAccountForm(account);
  const title = form.network ? BRAND_ICONS[form.network].title : "";
  const add = () => {
    const kept = form.done();
    if (kept) onDone(kept);
  };
  return (
    <Modal
      title={account ? `Your ${title}` : "Add an account"}
      onCancel={onClose}
      actions={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={add} disabled={!form.network}>
            {account ? "Done" : "Add"}
          </Button>
        </>
      }
    >
      {!account && <ProfileNetworkPicker picked={form.network} taken={taken} onPick={form.setNetwork} />}
      {form.network && (
        <>
          <Field
            lines="one"
            label={`Your name on ${title}`}
            value={form.handle}
            onChange={form.setHandle}
            limit={HANDLE_MAX}
            count={seenLength(form.handle)}
            note={form.wrongHandle}
            invalid={!!form.wrongHandle}
          />
          <Field
            lines="one"
            label="Link"
            hint="(optional)"
            placeholder="https://"
            value={form.url}
            onChange={form.setUrl}
            note={form.wrongLink ?? "Only https links. Without one, a click copies the name."}
            invalid={!!form.wrongLink}
          />
        </>
      )}
    </Modal>
  );
}
