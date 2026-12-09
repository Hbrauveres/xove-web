/**
 * Who a page is for: members, admins, signed-in people who aren't members yet, signed-out visitors, or
 * someone signed in whom Xovê asks "Is this you?" first.
 */
export type RouteRule = "member" | "admin" | "non-member" | "signed-out" | "confirm";
