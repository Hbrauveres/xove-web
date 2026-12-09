import type { Me } from "@services/xove-api-service";
import type { AuthState } from "@shared/stores/auth-store";
import type { RouteRule } from "../../types/route-rule.types";
import type { RouteAccess } from "../types/route-access.types";

const SHOW: RouteAccess = { kind: "show" };
const goTo = (to: string): RouteAccess => ({ kind: "redirect", to });

/** Where a signed-in person belongs: members and admins in the room, anyone else at request access. */
const homeFor = (status: string, admin: boolean) => (status === "MEMBER" || admin ? "/room" : "/request-access");

/** A member with "Set up your profile" still to do. */
const toSetUp = (me: Me) => me.status === "MEMBER" && !!me.setUp;

/** For a signed-in person, each page's rule. */
const SIGNED_IN: Record<RouteRule, (me: Me) => RouteAccess> = {
  "signed-out": (me) => goTo(homeFor(me.status, me.admin)),
  member: (me) => (me.status === "MEMBER" ? SHOW : goTo("/request-access")),
  admin: (me) => (me.admin ? SHOW : goTo(homeFor(me.status, false))),
  "non-member": (me) => (me.status === "MEMBER" ? goTo("/room") : SHOW),
  confirm: (me) => (me.confirm ? SHOW : goTo(homeFor(me.status, me.admin))),
  "set-up": (me) => (toSetUp(me) ? SHOW : goTo(homeFor(me.status, me.admin))),
};

/**
 * Only decides which screen to show. The real protection is the API: every protected
 * endpoint checks the session itself.
 */
export function routeAccess(rule: RouteRule, state: AuthState): RouteAccess {
  if (state.status === "loading") return { kind: "loading" };
  // Can't tell who's signed in: every page says so, whoever it's for.
  if (state.status === "unreachable" || state.status === "failed") return { kind: "cantReach", state };
  if (state.status === "signedOut") return rule === "signed-out" ? SHOW : goTo("/");
  return firstStep(state.me, rule) ?? SIGNED_IN[rule](state.me);
}

/**
 * A page that comes before any other: "Is this you?" (back after days away, or signed in again), whichever was
 * opened; then "Set up your profile", once. None, or that page itself: null.
 */
function firstStep(me: Me, rule: RouteRule): RouteAccess | null {
  if (me.confirm) return rule === "confirm" ? null : goTo("/is-this-you");
  if (toSetUp(me) && rule !== "set-up") return goTo("/set-up");
  return null;
}
