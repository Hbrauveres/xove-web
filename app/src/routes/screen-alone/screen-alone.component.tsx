import { useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import { HeaderAlone } from "@features/room";
import { ScrollThumb } from "@shared/components/scroll-thumb";
import { useAuth } from "@shared/stores/auth-store";
import { RouteGuard } from "../route-guard";
import styles from "./screen-alone.component.module.css";
import type { ScreenAloneProps } from "./types/screen-alone.types";

/**
 * A screen opened alone, from a link, a bookmark or a reload: no room underneath, the room's
 * header floating over the screen's top, with Enter room and no back arrow. Guarded as any page. The page
 * scrolls under Xovê's own scrollbar, drawn over it, so the banner runs to the window's edge.
 */
export function ScreenAlone({ rule, children }: ScreenAloneProps) {
  const { state, signOut } = useAuth();
  const navigate = useNavigate();
  const screen = useRef<HTMLDivElement>(null);
  const onSignOut = useCallback(async () => {
    await signOut();
    void navigate("/", { replace: true });
  }, [signOut, navigate]);
  return (
    <RouteGuard rule={rule}>
      <div ref={screen} className={styles.alone}>
        {state.status === "signedIn" && <HeaderAlone me={state.me} onSignOut={() => void onSignOut()} />}
        {children}
      </div>
      <ScrollThumb page content={screen} />
    </RouteGuard>
  );
}
