import { Navigate, useParams } from "react-router";
import { PageBar } from "@shared/components/page-bar";
import { PageShell } from "@shared/components/page-shell";
import { Toast } from "@shared/components/toast";
import { useAuth } from "@shared/stores/auth-store";
import { useProfile } from "@shared/stores/profile-cache-store";
import { codeIn } from "@shared/utils/code-format.util";
import { NO_ONE } from "../../constants/profile-words.constants";
import { ProfileView } from "../profile-view";
import styles from "./person.page.module.css";

/**
 * `/u/<code>`: someone's page, read-only, for members (the route's guard). The code is taken as
 * typed (any case, with or without its hyphen); mine opens `/profile`; one nobody has says so.
 */
export function PersonPage() {
  const code = codeIn(useParams().code ?? "");
  const { state } = useAuth();
  const entry = useProfile(code);
  if (state.status === "signedIn" && state.me.code === code) return <Navigate to="/profile" replace />;
  if (entry.status === "loading") return <PageShell variant="message">Loading…</PageShell>;
  if (entry.status === "failed") return <PageShell variant="message">{entry.message}</PageShell>;
  return (
    <PageShell variant="wide" bar={<PageBar section="profile" />}>
      <Toast page />
      {entry.status === "missing" ? (
        // The bar above holds the way back to the room.
        <h1 className={styles.none}>{NO_ONE}</h1>
      ) : (
        <ProfileView profile={entry.profile} mine={false} />
      )}
    </PageShell>
  );
}
