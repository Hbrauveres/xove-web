import { Face } from "@shared/components/face";
import { LabelPill } from "@shared/components/label-pill";
import { PersonRow } from "@shared/components/person-row";
import { AdminRemoveConfirm } from "../admin-remove-confirm";
import styles from "./admin-member-row.component.module.css";
import type { AdminMemberRowProps } from "./types/admin-member-row.types";
import { firstName } from "@shared/utils/first-name.util";

/** A member: their face, name and email, and Remove; an admin says Admin instead. Their name opens their profile. */
export function AdminMemberRow({ member, busy, asking, onAsk, onRemove, onOpen }: AdminMemberRowProps) {
  return (
    <li className={styles.member}>
      <PersonRow
        face={<Face name={member.name} photo={member.avatarUrl} size={32} />}
        name={
          // The row ends with Remove, so it can't be one button: the name is what opens the profile.
          <button
            type="button"
            className={styles.open}
            aria-label={`Open ${member.name}'s profile`}
            onClick={() => onOpen(member.code)}
          >
            {member.name}
          </button>
        }
        line={member.email}
        end={
          member.admin ? (
            <LabelPill tone="solid">Admin</LabelPill>
          ) : (
            <AdminRemoveConfirm
              firstName={firstName(member.name, "member")}
              asking={asking}
              busy={busy}
              onAsk={(on) => onAsk(on ? member.code : null)}
              onRemove={() => onRemove(member.code)}
            />
          )
        }
      />
    </li>
  );
}
