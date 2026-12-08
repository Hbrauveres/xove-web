import type { ComponentProps } from "react";
import type { PeopleRow } from "../../people-row";

/** One row of a section: its person's id, then the row itself. */
export type SectionRow = ComponentProps<typeof PeopleRow> & { id: string };

export interface PeopleSectionProps {
  /** Its heading, and its list's name ("On screen", "Watching"). */
  label: string;
  rows: SectionRow[];
}
