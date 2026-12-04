import { expect, it } from "vitest";
import { growFrames } from "./grow.util";

it("starts on the popup's box and ends in the layer's own place, moving and scaling only", () => {
  const frames = growFrames(
    { left: 100, top: 300, width: 400, height: 200 },
    { left: 0, top: 0, width: 800, height: 800 },
  );

  expect(frames[0]).toMatchObject({
    transform: "translate(100px, 300px) scale(0.5, 0.25)",
    transformOrigin: "top left",
  });
  expect(frames[1]).toMatchObject({ transform: "none", opacity: 1 });
  expect(Object.keys(frames[0] ?? {}).sort()).toEqual(["opacity", "transform", "transformOrigin"]);
});
