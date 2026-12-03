/**
 * Characters that show nothing or turn the text around, by kind: controls, formats (the joiner inside
 * an emoji aside), private and unassigned ones, line and paragraph separators. The API refuses the
 * same.
 */
export const UNSEEN_KINDS = /[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Zl}\p{Zp}]/u;
/** The blanks that aren't spaces (Hangul fillers, the Braille blank, the Mongolian vowel separator). */
export const BLANKS = "\u115F\u1160\u3164\uFFA0\u2800\u180E";
/** The joiner inside an emoji (👩‍💻): kept. */
export const JOINER = "\u200D";
/** A space of any kind, or a tab: runs of them become one space. */
export const SPACE = /[\p{Zs}\t]/u;
