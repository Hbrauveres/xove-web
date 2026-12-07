import { describe, expect, it } from "vitest";
import { imageForm } from "./image-form.util";

describe("imageForm", () => {
  it("holds only the file when there's no crop", () => {
    const form = imageForm("banner", new Blob(["png"], { type: "image/png" }));

    expect([...form.keys()]).toEqual(["file"]);
  });

  it("sends the crop as whole pixels", () => {
    const form = imageForm("picture", new Blob(["jpg"]), { x: 10.4, y: 0.6, w: 299.5, h: 300 });

    expect(Object.fromEntries([...form.entries()].filter(([k]) => k !== "file"))).toEqual({
      x: "10",
      y: "1",
      w: "300",
      h: "300",
    });
  });
});
