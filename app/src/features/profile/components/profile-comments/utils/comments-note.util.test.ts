import { expect, it } from "vitest";
import type { CommentsState } from "../types/profile-comments.types";
import { commentsNote } from "./comments-note.util";

const ready = (on: boolean, count: number): CommentsState => ({
  status: "ready",
  comments: { on, count, comments: [] },
});

it("says loading, or why they can't be read", () => {
  expect(commentsNote({ status: "loading" }, false, false)).toBe("Loading…");
  expect(commentsNote({ status: "failed", message: "Couldn't reach" }, false, false)).toBe("Couldn't reach");
});

it("says they're off, fully to the owner", () => {
  expect(commentsNote(ready(false, 3), false, false)).toBe("Comments are off.");
  expect(commentsNote(ready(false, 3), true, false)).toMatch(/^Comments are off: no one sees them/);
});

it("says none yet, unless the box is open for the first one; nothing when there are some", () => {
  expect(commentsNote(ready(true, 0), false, false)).toBe("No comments yet.");
  expect(commentsNote(ready(true, 0), false, true)).toBeNull();
  expect(commentsNote(ready(true, 2), false, false)).toBeNull();
});
