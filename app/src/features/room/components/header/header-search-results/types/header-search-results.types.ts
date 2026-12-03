import type { PersonCode } from "@services/xove-api-service";
import type { PeopleSearch } from "../../../../types/people-search.types";

export interface HeaderSearchResultsProps {
  /** A search that answered, or failed. */
  search: Exclude<PeopleSearch, { status: "idle" }>;
  id: string;
  /** A result was pressed: open that person's profile beside its row. */
  onPick: (code: PersonCode, row: HTMLElement) => void;
}
