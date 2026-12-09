import { createElement, type ReactNode } from "react";
import type { RouteRule } from "../../types/route-rule.types";
import { RouteGuard } from "../../route-guard";

/** A page shown only to the people `rule` allows; anyone else is sent where they belong. */
export function guarded(rule: RouteRule, page: ReactNode) {
  return createElement(RouteGuard, { rule }, page);
}
