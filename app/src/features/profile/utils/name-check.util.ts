import {
  ABOUT_MAX,
  CODE_POINTS_PER_CHARACTER,
  HANDLE_MAX,
  LINK_MAX,
  NAME_MAX,
  NAME_MIN,
} from "../constants/profile-rules.constants";
import {
  ABOUT_ANGLES,
  ABOUT_LONG,
  ABOUT_UNSEEN,
  HANDLE_NEEDED,
  HANDLE_UNSEEN,
  LINK_HTTPS,
  NAME_ANGLES,
  NAME_LENGTH,
  NAME_UNSEEN,
} from "../constants/profile-words.constants";
import { BLANKS, JOINER, SPACE, UNSEEN_KINDS } from "../constants/unseen.constants";

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

/** How many characters people see: an emoji is one. */
export const seenLength = (text: string) => [...graphemes.segment(text)].length;

/** Past its limit in characters, or in the code points the API keeps for them. */
const longer = (text: string, max: number) =>
  seenLength(text) > max || [...text].length > max * CODE_POINTS_PER_CHARACTER;

/** A line as it's kept: runs of spaces made one, trimmed. */
export const tidyLine = (text: string) => text.split(SPACE).filter(Boolean).join(" ");

/** An About as it's kept: each line's spaces tidied, the whole trimmed of blank lines. */
export const tidyAbout = (text: string) => text.split("\n").map(tidyLine).join("\n").trim();

/** Whether a character shows nothing or turns the text around (a line break isn't asked). */
const unseen = (text: string) => [...text].some((c) => c !== JOINER && (BLANKS.includes(c) || UNSEEN_KINDS.test(c)));

/** What's wrong with a name, as the API would say it, or null. */
export function nameProblem(typed: string): string | null {
  const name = tidyLine(typed);
  if (/[<>]/.test(name)) return NAME_ANGLES;
  if (unseen(name)) return NAME_UNSEEN;
  return seenLength(name) < NAME_MIN || longer(name, NAME_MAX) ? NAME_LENGTH : null;
}

/** What's wrong with an About (it may be empty), or null. */
export function aboutProblem(typed: string): string | null {
  const about = tidyAbout(typed);
  if (/[<>]/.test(about)) return ABOUT_ANGLES;
  if (unseen(about.replaceAll("\n", ""))) return ABOUT_UNSEEN;
  return longer(about, ABOUT_MAX) ? ABOUT_LONG : null;
}

/** What's wrong with a name on another network, or null. */
export function handleProblem(typed: string): string | null {
  const handle = tidyLine(typed);
  if (/[<>]/.test(handle) || unseen(handle)) return HANDLE_UNSEEN;
  return handle === "" || longer(handle, HANDLE_MAX) ? HANDLE_NEEDED : null;
}

/** What's wrong with a link (it may be empty): https only, with a host. */
export function linkProblem(typed: string): string | null {
  const link = typed.trim();
  if (!link) return null;
  try {
    const url = new URL(link);
    const ok = url.protocol === "https:" && url.hostname !== "" && link.length <= LINK_MAX && !/[\s<>"]/.test(link);
    return ok ? null : LINK_HTTPS;
  } catch {
    return LINK_HTTPS;
  }
}
