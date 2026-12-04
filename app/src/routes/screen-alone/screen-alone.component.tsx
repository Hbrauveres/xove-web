import { useCallback } from "react";
import { useNavigate } from "react-router";
import { HeaderAlone } from "@features/room";
import { useAuth } from "@shared/stores/auth-store";
import { RouteGuard } from "../route-guard";
import styles from "./screen-alone.component.module.css";
import type { ScreenAloneProps } from "./types/screen-alone.types";

/**
 * A screen opened alone, from a link, a bookmark or a reload: no room underneath, the room's
 * header floating over the screen's top, with Enter room and no back arrow. Guarded as any page.
 */
export function ScreenAlone({ rule, children }: ScreenAloneProps) {
  const { state, signOut } = useAuth();
  const navigate = useNavigate();
  const onSignOut = useCallback(async () => {
    await signOut();
    void navigate("/", { replace: true });
  }, [signOut, navigate]);
  return (
    <RouteGuard rule={rule}>
      <div className={styles.alone}>
        {state.status === "signedIn" && <HeaderAlone me={state.me} onSignOut={() => void onSignOut()} />}
        {children}
      </div>
    </RouteGuard>
  );
}
