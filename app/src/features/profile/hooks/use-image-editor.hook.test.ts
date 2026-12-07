import { act, renderHook, waitFor } from "@testing-library/react";
import type { KeyboardEvent } from "react";
import { expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { installFakeApi } from "../../../testing/fakes/api.fake";
import { aRecentImage } from "../../../testing/factories/recent-image.factory";
import { useImageEditor } from "./use-image-editor.hook";

const bitmap = (width: number, height: number) => ({ width, height, close: () => {} }) as ImageBitmap;
const arrow = {
  key: "ArrowLeft",
  shiftKey: false,
  preventDefault: () => {},
  currentTarget: { clientWidth: 880 },
} as unknown as KeyboardEvent<HTMLCanvasElement>;

it("opens on the image in use, at its saved crop, with nothing to save yet", async () => {
  const server = installFakeApi();
  const inUse = aRecentImage({ code: "INUSE001", inUse: true, crop: { x: 400, y: 0, w: 800, h: 800 } });
  server.originals.picture = [inUse, aRecentImage({ code: "OLDONE01" })];
  const load = vi.spyOn(imageService, "load").mockResolvedValue(bitmap(1200, 800));

  const { result } = renderHook(() => useImageEditor("picture"));

  await waitFor(() => expect(result.current.photo).not.toBeNull());
  expect(load).toHaveBeenCalledWith(inUse.original);
  expect(result.current.changed).toBe(false);
  expect(await result.current.toSave()).toEqual({
    kind: "crop",
    original: "INUSE001",
    crop: { x: 400, y: 0, w: 800, h: 800 },
  });
});

it("after a move, Save sends only the new crop of the same original", async () => {
  const server = installFakeApi();
  server.originals.picture = [aRecentImage({ code: "INUSE001", inUse: true, crop: { x: 200, y: 0, w: 800, h: 800 } })];
  vi.spyOn(imageService, "load").mockResolvedValue(bitmap(1200, 800));
  const { result } = renderHook(() => useImageEditor("picture"));
  await waitFor(() => expect(result.current.photo).not.toBeNull());

  act(() => result.current.photoView.onKeyDown(arrow));

  expect(result.current.changed).toBe(true);
  const save = await result.current.toSave();
  expect(save).toMatchObject({ kind: "crop", original: "INUSE001" });
  expect(save?.crop.x).toBeGreaterThan(200);
});

it("a recent one picked opens at its last crop, and is something to save", async () => {
  const server = installFakeApi();
  const old = aRecentImage({ code: "OLDONE01", crop: { x: 0, y: 100, w: 600, h: 600 } });
  server.originals.picture = [aRecentImage({ code: "INUSE001", inUse: true }), old];
  vi.spyOn(imageService, "load").mockResolvedValue(bitmap(1200, 800));
  const { result } = renderHook(() => useImageEditor("picture"));
  await waitFor(() => expect(result.current.photo).not.toBeNull());

  await act(() => result.current.pick(old));

  expect(result.current.changed).toBe(true);
  expect(await result.current.toSave()).toEqual({ kind: "crop", original: "OLDONE01", crop: old.crop });
});

it("a chosen file is sent with where to cut it, in its own pixels", async () => {
  installFakeApi();
  const file = new File([new Uint8Array(8)], "me.jpg", { type: "image/jpeg" });
  vi.spyOn(imageService, "open").mockResolvedValue(bitmap(3000, 2000));
  const { result } = renderHook(() => useImageEditor("picture"));
  await waitFor(() => expect(result.current.recent.list).toEqual([]));

  await act(() => result.current.choose(file));

  expect(result.current.changed).toBe(true);
  expect(await result.current.toSave()).toEqual({ kind: "upload", file, crop: { x: 500, y: 0, w: 2000, h: 2000 } });
});

it("with nothing in use, opens empty; cleared after a removal, it's empty again and reads the list", async () => {
  const server = installFakeApi();
  server.originals.picture = [aRecentImage({ code: "INUSE001", inUse: true })];
  vi.spyOn(imageService, "load").mockResolvedValue(bitmap(1200, 800));
  const { result } = renderHook(() => useImageEditor("picture"));
  await waitFor(() => expect(result.current.photo).not.toBeNull());
  server.originals.picture = [aRecentImage({ code: "INUSE001" })];

  await act(() => result.current.cleared());

  expect(result.current.photo).toBeNull();
  expect(result.current.recent.list?.[0]?.inUse).toBe(false);
  expect(await result.current.toSave()).toBeNull();
});

it("forgetting the photo being looked at empties the editor", async () => {
  const server = installFakeApi();
  const old = aRecentImage({ code: "OLDONE01" });
  server.originals.picture = [old];
  vi.spyOn(imageService, "load").mockResolvedValue(bitmap(1200, 800));
  const { result } = renderHook(() => useImageEditor("picture"));
  await waitFor(() => expect(result.current.recent.list).toHaveLength(1));
  expect(result.current.photo).toBeNull();
  await act(() => result.current.pick(old));

  await act(() => result.current.forget("OLDONE01"));

  expect(result.current.photo).toBeNull();
  expect(result.current.recent.list).toEqual([]);
});

it("keeps a file chosen while the image in use is still loading, and shows it loading till then", async () => {
  const server = installFakeApi();
  server.originals.picture = [aRecentImage({ code: "INUSE001", inUse: true })];
  let arrive: (b: ImageBitmap) => void = () => {};
  vi.spyOn(imageService, "load").mockReturnValue(new Promise((r) => (arrive = r)));
  vi.spyOn(imageService, "open").mockResolvedValue(bitmap(900, 900));
  const { result } = renderHook(() => useImageEditor("picture"));
  await waitFor(() => expect(result.current.recent.opening).not.toBeNull());
  expect(result.current.loading).toBe(true);

  await act(() => result.current.choose(new File(["x"], "mine.png", { type: "image/png" })));
  await act(async () => arrive(bitmap(1200, 800)));

  expect(result.current.loading).toBe(false);
  expect(result.current.photo?.from).toHaveProperty("file");
});
