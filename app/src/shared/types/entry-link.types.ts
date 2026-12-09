/**
 * A link in the header of a page before the room: words that lead nowhere yet (no `to`), or a page;
 * `strong` in the heavier weight.
 */
export type EntryLink = { label: string; to?: string; strong?: boolean };
