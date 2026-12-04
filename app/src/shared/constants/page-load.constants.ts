/**
 * This page load's own mark. A screen opened over the room writes it in its history entry; the
 * browser keeps that entry across a reload, but a reload makes a new mark, so a reloaded screen
 * shows alone, as a link or a bookmark does.
 */
export const PAGE_LOAD = crypto.randomUUID();
