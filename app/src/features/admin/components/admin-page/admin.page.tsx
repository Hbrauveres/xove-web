import { ErrorNotice } from "@shared/components/error-notice";
import { useOpenScreen } from "@shared/hooks/use-open-screen.hook";
import { useAdmin } from "../../stores/admin-store";
import { AdminHead } from "../admin-head";
import { AdminMembers } from "../admin-members";
import { AdminRequests } from "../admin-requests";
import styles from "./admin.page.module.css";
import type { AdminPageProps } from "./types/admin-page.types";

/**
 * Who's waiting to get in, and who's in, under Admin's head. Only admins reach it, over the room
 * or alone (the routes frame it); a member's name opens their profile, over the room when Admin is.
 */
export function AdminPage({ place }: AdminPageProps) {
  const { lists, error, busy, asking, ask, approve, decline, remove } = useAdmin();
  const open = useOpenScreen();

  return (
    <main className={styles.admin}>
      <AdminHead place={place} waiting={lists?.requests.length} members={lists?.members.length} />
      <div className={styles.body}>
        {!lists && !error && <output className={styles.loading}>Loading…</output>}
        {error && (
          <div className={styles.error}>
            <ErrorNotice>{error}</ErrorNotice>
          </div>
        )}
        {lists && (
          <div className={styles.columns}>
            <AdminRequests requests={lists.requests} busy={busy} onApprove={approve} onDecline={decline} />
            <AdminMembers
              members={lists.members}
              busy={busy}
              asking={asking}
              onAsk={ask}
              onRemove={remove}
              onOpen={(code) => open(`/u/${code}`)}
            />
          </div>
        )}
      </div>
    </main>
  );
}
