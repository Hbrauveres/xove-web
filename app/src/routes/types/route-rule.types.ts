/**
 * Who a page is for: members, admins, signed-in people who aren't members yet, signed-out visitors, or
 * someone signed in whom Xovê asks "Is this you?" first, or a member with "Set up your profile" still to do.
 */
export type RouteRule = "member" | "admin" | "non-member" | "signed-out" | "confirm" | "set-up";
