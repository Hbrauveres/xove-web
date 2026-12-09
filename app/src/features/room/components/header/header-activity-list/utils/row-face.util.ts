import { hueOf } from "@shared/utils/person-colour.util";
import type { Friend } from "../../../../types/room-view.types";
import { personName } from "../../../../utils/person-name.util";
import type { RowFace } from "../../../../types/row-face.types";

/** An activity row's face: the person's own, or someone no longer known's initial on their id's colour. */
export function rowFace(personId: string | null, people: Friend[]): RowFace | null {
  if (personId === null) return null;
  const person = people.find((p) => p.id === personId);
  return {
    name: personName(people, personId),
    hue: person?.hue ?? hueOf(personId),
    photo: person?.picture ?? null,
  };
}
