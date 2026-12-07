import { expect, it } from "vitest";
import { aRecentImage } from "../../../testing/factories/recent-image.factory";
import { editorState } from "./editor-state.util";

const bitmap = { width: 1200, height: 800, close: () => {} } as ImageBitmap;
const start = { zoom: 1, x: 0, y: 0 };
/** The picture in use and an older one. */
const recent = () => ({
  inUse: aRecentImage({ code: "INUSE001", inUse: true }),
  old: aRecentImage({ code: "OLDONE01" }),
});

it("has nothing to save on the picture in use until it moves", () => {
  const { inUse, old } = recent();
  const photo = { image: bitmap, start, from: { original: inUse } };
  expect(editorState(photo, [inUse, old], false)).toEqual({ shown: "INUSE001", inUse: true, changed: false });
  expect(editorState(photo, [inUse, old], true).changed).toBe(true);
});

it("saves another original, or a new file, as they are", () => {
  const { inUse, old } = recent();
  expect(editorState({ image: bitmap, start, from: { original: old } }, [inUse, old], false).changed).toBe(true);
  const file = new File([], "me.png");
  expect(editorState({ image: bitmap, start, from: { file } }, [inUse], false)).toEqual({
    shown: null,
    inUse: true,
    changed: true,
  });
});

it("is empty with no photo, and nothing in use when none is", () => {
  const { old } = recent();
  expect(editorState(null, [old], false)).toEqual({ shown: null, inUse: false, changed: false });
  expect(editorState(null, null, false).inUse).toBe(false);
});
