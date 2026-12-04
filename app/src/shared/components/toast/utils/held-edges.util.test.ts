import { expect, it } from "vitest";
import { heldEdges } from "./held-edges.util";

it("keeps it inside the box's edges, and gives nothing without a box", () => {
  expect(heldEdges({ host: document.body, top: 60, left: 200, right: 120 })).toEqual({
    top: "calc(60px + var(--space-3))",
    left: "calc(200px + var(--space-4))",
    right: "calc(120px + var(--space-4))",
  });
  expect(heldEdges(null)).toBeUndefined();
});
