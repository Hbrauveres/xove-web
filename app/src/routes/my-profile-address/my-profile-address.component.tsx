import { Navigate, useLocation } from "react-router";
import { useAuth } from "@shared/stores/auth-store";

/** `/profile` went: an old link to it opens mine at `/u/<my code>`, the same way it came. */
export function MyProfileAddress() {
  const { state } = useAuth();
  const location = useLocation();
  if (state.status !== "signedIn") return null;
  return <Navigate to={`/u/${state.me.code}`} replace state={location.state} />;
}
