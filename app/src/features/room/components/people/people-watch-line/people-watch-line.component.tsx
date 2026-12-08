import { PersonName } from "@shared/components/person-name";
import type { PeopleWatchLineProps } from "./types/people-watch-line.types";

/** Under a name in Watching: "Watching" and whom, the name kept whole or cut; or the line alone. */
export function PeopleWatchLine({ note }: PeopleWatchLineProps) {
  if (!note.name) return <>{note.words}</>;
  return (
    <>
      {note.words} <PersonName name={note.name} tip={false} />
    </>
  );
}
