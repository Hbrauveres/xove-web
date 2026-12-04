import { Route, Routes } from "react-router";
import { AdminPage } from "@features/admin";
import { RouteGuard } from "../route-guard";
import { ProfileLayer } from "../profile-layer";
import { ScreenLayer } from "../screen-layer";

/** The screens that open over the room, each in its layer, guarded as when alone. */
export function LayerRoutes() {
  return (
    <Routes>
      <Route
        path="/u/:code"
        element={
          <RouteGuard rule="member">
            <ProfileLayer />
          </RouteGuard>
        }
      />
      <Route
        path="/admin"
        element={
          <RouteGuard rule="admin">
            <ScreenLayer title="Admin">
              <AdminPage place="layer" />
            </ScreenLayer>
          </RouteGuard>
        }
      />
      <Route path="*" element={null} />
    </Routes>
  );
}
