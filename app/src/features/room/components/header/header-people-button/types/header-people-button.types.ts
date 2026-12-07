import type { PeopleToggle } from "../../../../types/people.types";

export interface HeaderPeopleButtonProps extends PeopleToggle {
  /** How many are in the room. */
  count: number;
}
