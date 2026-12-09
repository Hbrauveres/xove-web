import { describe, expect, it } from "vitest";
import { cardFolded, cardPressed, cardsShut } from "./one-card.util";

const none = () => ({ open: null, next: null, shown: null });

describe("one card open at a time", () => {
  it("opens the card of the row pressed, and folds it pressed again, shown until it has", () => {
    const opened = cardPressed(none(), "A");
    expect(opened).toEqual({ open: "A", next: null, shown: "A" });
    const folding = cardPressed(opened, "A");
    expect(folding).toEqual({ open: null, next: null, shown: "A" });
    expect(cardFolded(folding)).toEqual(none());
  });

  it("switches in two changes: the open card folds, then the next unfolds once it has", () => {
    const folding = cardPressed({ open: "A", next: null, shown: "A" }, "B");
    expect(folding).toEqual({ open: null, next: "B", shown: "A" });
    expect(cardFolded(folding)).toEqual({ open: "B", next: null, shown: "B" });
  });

  it("stays shut when a card folds with nobody next", () => {
    expect(cardFolded(none())).toEqual(none());
  });

  it("takes the last row pressed while a card is still folding", () => {
    expect(cardPressed({ open: null, next: "B", shown: "A" }, "C")).toEqual({ open: null, next: "C", shown: "A" });
  });

  it("folds the open card when the drawer folds, and opens none after it", () => {
    expect(cardsShut({ open: "A", next: null, shown: "A" })).toEqual({ open: null, next: null, shown: "A" });
    expect(cardFolded(cardsShut({ open: null, next: "B", shown: "A" }))).toEqual(none());
  });
});
