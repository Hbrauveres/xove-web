import { describe, expect, it } from "vitest";
import type { ProfileComment } from "@services/xove-api-service";
import { commentAsSeen } from "./comment-as-seen.util";

const ME = "P0000001";
const comment = (author: string, replies: ProfileComment[] = []): ProfileComment => ({
  code: `c-${author}`,
  author,
  name: "Someone",
  picture: null,
  text: "Hi",
  at: "2026-12-06T10:00:00Z",
  canDelete: true,
  replies,
});

describe("a comment's delete, as the admin view says", () => {
  it("keeps the API's word with the view on", () => {
    const seen = commentAsSeen(comment("P0000009"), { adminView: true, mine: false, me: ME });
    expect(seen.canDelete).toBe(true);
  });

  it("with the view off, shows it only where a member would have it: my own comment", () => {
    expect(commentAsSeen(comment("P0000009"), { adminView: false, mine: false, me: ME }).canDelete).toBe(false);
    expect(commentAsSeen(comment(ME), { adminView: false, mine: false, me: ME }).canDelete).toBe(true);
  });

  it("with the view off, keeps every delete on my own profile", () => {
    expect(commentAsSeen(comment("P0000009"), { adminView: false, mine: true, me: ME }).canDelete).toBe(true);
  });

  it("decides each reply on its own", () => {
    const seen = commentAsSeen(comment(ME, [comment("P0000009"), comment(ME)]), {
      adminView: false,
      mine: false,
      me: ME,
    });
    expect(seen.replies.map((r) => r.canDelete)).toEqual([false, true]);
  });

  it("never adds a delete the API didn't give", () => {
    const given = { ...comment(ME), canDelete: false };
    expect(commentAsSeen(given, { adminView: true, mine: true, me: ME }).canDelete).toBe(false);
  });
});
