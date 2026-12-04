import type { PersonCode, StreamsState } from "@services/xove-api-service";

/** Someone in the room, as the API lists them. */
export type Here = NonNullable<StreamsState["here"]>[number];

/** Who watches what, as the API lists it. */
export type Watch = NonNullable<StreamsState["watching"]>[number];

/** Anything that carries a person's name and picture. */
export type Named = { code: PersonCode; name: string; picture: string | null };
