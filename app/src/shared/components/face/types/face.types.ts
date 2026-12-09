/** A tile: the pages before the room's face, a rounded square with two initials (sized by its tokens). */
interface TileFaceProps {
  look: "tile";
  /** Whose face: its first and last words' first letters are the initials. */
  name: string;
  /** Their photo; while it's missing or broken, their initials. */
  photo?: string | null | undefined;
}

export type FaceProps = RoundFaceProps | TileFaceProps;

/** A round face: in the room, or on the account's pages. */
interface RoundFaceProps {
  look?: "round" | undefined;
  /** Whose face: its first letter is the initial. */
  name: string;
  /** In the room: the person's own colour, from their id, with a white initial. */
  hue?: number | undefined;
  /** A real user's photo; while it's missing or broken, their initial. */
  photo?: string | null | undefined;
  /** Width and height, in px. */
  size: number;
  /** A red ring while this person is live (on a photo or an initial). */
  onAir?: boolean | undefined;
  /** Their voice is heard now (mine: being sent), live or not: the ring shows in the speaking green, same width. */
  talking?: boolean | undefined;
  /** Where the ring goes: around the face, or inside its edge, to line up with what's beside it. */
  ring?: "outside" | "inside" | undefined;
}

/** The ring a room face wears: none, live (around the face or inside its edge), talking or not. */
export interface FaceRing {
  /** The stylesheet's class for the ring, or none. */
  look: "onAir" | "onAirInside" | null;
  "data-ring": "outside" | "inside" | undefined;
  "data-talking": true | undefined;
}
