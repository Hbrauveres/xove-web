import { Navigate, Route, Routes } from "react-router";
import { AdminPage } from "@features/admin";
import { HomePage } from "@features/home";
import { PersonPage, ProfilePage } from "@features/profile";
import { RequestAccessPage } from "@features/request-access";
import { RoomPage } from "@features/room/components/room/room-page";
import { RouteGuard } from "../route-guard";

/**
 *  /                 home + Google sign-in (signed-in people are sent on)
 *  /request-access   signed in, not a member yet
 *  /room             members
 *  /profile          members: my own profile, to see and edit
 *  /u/:code          members: someone's profile
 *  /admin            admins
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <RouteGuard rule="signed-out">
            <HomePage />
          </RouteGuard>
        }
      />
      <Route
        path="/request-access"
        element={
          <RouteGuard rule="non-member">
            <RequestAccessPage />
          </RouteGuard>
        }
      />
      <Route
        path="/room"
        element={
          <RouteGuard rule="member">
            <RoomPage />
          </RouteGuard>
        }
      />
      <Route
        path="/profile"
        element={
          <RouteGuard rule="member">
            <ProfilePage />
          </RouteGuard>
        }
      />
      <Route
        path="/u/:code"
        element={
          <RouteGuard rule="member">
            <PersonPage />
          </RouteGuard>
        }
      />
      <Route
        path="/admin"
        element={
          <RouteGuard rule="admin">
            <AdminPage />
          </RouteGuard>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
