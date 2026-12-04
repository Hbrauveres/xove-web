import { CountChip } from "@shared/components/count-chip";
import { PageText } from "@shared/components/page-text";
import { SoftCard } from "@shared/components/soft-card";
import { AdminMemberRow } from "../admin-member-row";
import styles from "./admin-members.component.module.css";
import type { AdminMembersProps } from "./types/admin-members.types";

/** Who's in, in a soft card, counted, and what removing one does. */
export function AdminMembers({ members, busy, asking, onAsk, onRemove, onOpen }: AdminMembersProps) {
  return (
    <SoftCard
      title="Members"
      note="Everyone who can enter the room."
      aside={<CountChip count={members.length} tone="neutral" />}
    >
      <ul className={styles.list}>
        {members.map((m) => (
          <AdminMemberRow
            key={m.code}
            member={m}
            busy={busy}
            asking={asking === m.code}
            onAsk={onAsk}
            onOpen={onOpen}
            onRemove={onRemove}
          />
        ))}
      </ul>
      <PageText variant="note">Removing someone signs them out everywhere. They can ask for access again.</PageText>
    </SoftCard>
  );
}
