import { describe, expect, it } from "vitest";
import { cardFolded, cardPressed } from "./one-card.util";

const none = () => ({ open: null, next: null });

describe("one card open at a time", () => {
  it("opens the card of the row pressed, and folds it pressed again", () => {
    const opened = cardPressed(none(), "A");
    expect(opened).toEqual({ open: "A", next: null });
    expect(cardPressed(opened, "A")).toEqual({ open: null, next: null });
  });

  it("switches in two changes: the open card folds, then the next unfolds once it has", () => {
    const folding = cardPressed({ open: "A", next: null }, "B");
    expect(folding).toEqual({ open: null, next: "B" });
    expect(cardFolded(folding)).toEqual({ open: "B", next: null });
  });

  it("stays shut when a card folds with nobody next", () => {
    expect(cardFolded(none())).toEqual({ open: null, next: null });
  });

  it("takes the last row pressed while a card is still folding", () => {
    expect(cardPressed({ open: null, next: "B" }, "C")).toEqual({ open: null, next: "C" });
  });
});
