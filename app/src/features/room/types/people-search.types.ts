import type { PersonResult } from "@services/xove-api-service";

/** The search as the header shows it: nothing yet, its results for a text, or what went wrong. */
export type PeopleSearch =
  | { status: "idle" }
  | { status: "done"; text: string; results: PersonResult[] }
  | { status: "failed"; message: string };
