import { Navigate, Route, Routes, useLocation } from "react-router";
import { AdminPage } from "@features/admin";
import { HomePage } from "@features/home";
import { IsThisYouPage } from "@features/is-this-you";
import { ProfileScreen, SetUpPage } from "@features/profile";
import { RequestAccessPage } from "@features/request-access";
import { RoomPage } from "@features/room";
import { SignedInPage, SignInPage } from "@features/sign-in";
import { underneathOf } from "@shared/utils/underneath.util";
import { LayerRoutes } from "../layer-routes";
import { MyProfileAddress } from "../my-profile-address";
import { ScreenAlone } from "../screen-alone";
import { guarded } from "./utils/guarded.util";

/**
 *  /                 the landing page (signed-in people are sent on)
 *  /sign-in          Sign in, through Google's window (signed-out)
 *  /create-account   Create your account, the same way (signed-out)
 *  /signed-in        where Google's sign-in comes back to: in its window, tells the page and closes
 *  /is-this-you      signed in, asked "Is this you?" first (back after days away, or signed in again)
 *  /set-up           a new member, once, after "Is this you?": Set up your profile
 *  /request-access   signed in, not a member yet
 *  /room             members
 *  /u/:code          members: a profile, mine editable (`/profile` opens mine)
 *  /admin            admins
 *
 * A profile or Admin opened from the room keeps the room underneath in its history entry:
 * the room stays drawn, its call untouched, and the screen is a layer over it. Opened
 * any other way (a link, a reload), the same address shows the screen alone.
 */
export function AppRoutes() {
  const location = useLocation();
  const underneath = underneathOf(location.state);
  return (
    <>
      <Routes location={underneath ?? location}>
        <Route path="/" element={guarded("signed-out", <HomePage />)} />
        <Route path="/sign-in" element={guarded("signed-out", <SignInPage kind="sign-in" />)} />
        <Route path="/create-account" element={guarded("signed-out", <SignInPage kind="create-account" />)} />
        <Route path="/signed-in" element={<SignedInPage />} />
        <Route path="/is-this-you" element={guarded("confirm", <IsThisYouPage />)} />
        <Route path="/set-up" element={guarded("set-up", <SetUpPage />)} />
        <Route path="/request-access" element={guarded("non-member", <RequestAccessPage />)} />
        <Route path="/room" element={guarded("member", <RoomPage />)} />
        <Route path="/profile" element={guarded("member", <MyProfileAddress />)} />
        <Route
          path="/u/:code"
          element={
            <ScreenAlone rule="member">
              <ProfileScreen place="alone" />
            </ScreenAlone>
          }
        />
        <Route
          path="/admin"
          element={
            <ScreenAlone rule="admin">
              <AdminPage place="alone" />
            </ScreenAlone>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {underneath && <LayerRoutes />}
    </>
  );
}
