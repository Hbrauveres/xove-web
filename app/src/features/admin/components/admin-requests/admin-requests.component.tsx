import { CountChip } from "@shared/components/count-chip";
import { PageText } from "@shared/components/page-text";
import { SoftCard } from "@shared/components/soft-card";
import { AdminRequestCard } from "../admin-request-card";
import styles from "./admin-requests.component.module.css";
import type { AdminRequestsProps } from "./types/admin-requests.types";

/** Who's waiting to get in, in a soft card, counted in red while anyone is. */
export function AdminRequests({ requests, busy, onApprove, onDecline }: AdminRequestsProps) {
  return (
    <SoftCard
      title="Waiting for access"
      note="Approve lets them into the room."
      aside={<CountChip count={requests.length} tone={requests.length > 0 ? "attention" : "neutral"} />}
    >
      {requests.length === 0 ? (
        <PageText variant="note">No one is waiting right now.</PageText>
      ) : (
        <ul className={styles.list}>
          {requests.map((r) => (
            <AdminRequestCard key={r.code} request={r} busy={busy} onApprove={onApprove} onDecline={onDecline} />
          ))}
        </ul>
      )}
    </SoftCard>
  );
}
