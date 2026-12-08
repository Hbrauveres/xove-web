import type { Friend, Sharer } from "../../../../types/room-view.types";
import type { PeopleFacts, PeopleSections } from "../../../../types/people.types";
import { personLine } from "./person-line.util";

/** Everyone live, the stage's first, then by when they started. */
function onScreenOf({ sharers, stageId }: PeopleFacts): Sharer[] {
  const rank = (s: Sharer) => (s.person.id === stageId ? -Infinity : s.since);
  return [...sharers].sort((a, b) => rank(a) - rank(b));
}

/** By when they arrived; someone the API gave no time for goes last, by name. */
function byArrival(arrivedAt: PeopleFacts["arrivedAt"]) {
  return (a: Friend, b: Friend) => {
    const [ta, tb] = [arrivedAt[a.id], arrivedAt[b.id]];
    if (ta !== undefined && tb !== undefined) return ta - tb;
    if (ta !== undefined || tb !== undefined) return ta === undefined ? 1 : -1;
    return a.name.localeCompare(b.name);
  };
}

/** The drawer's two sections: On screen, everyone live; Watching, everyone else, me first. */
export function peopleSections(facts: PeopleFacts): PeopleSections {
  const onScreen = onScreenOf(facts);
  const live = new Set(onScreen.map((s) => s.person.id));
  const nameOf = (id: string) => facts.people.find((p) => p.id === id)?.name ?? "someone";
  const rest = facts.people.filter((p) => !live.has(p.id)).sort(byArrival(facts.arrivedAt));
  const ordered = [...rest.filter((p) => p.id === facts.meId), ...rest.filter((p) => p.id !== facts.meId)];
  const watching = ordered.map((person) => ({
    person,
    mine: person.id === facts.meId,
    line: personLine(facts.watchingOf[person.id], live, { meId: facts.meId, nameOf }),
  }));
  return { onScreen, watching };
}
