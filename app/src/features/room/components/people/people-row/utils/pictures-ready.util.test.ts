import { expect, it, vi } from "vitest";
import { onFakeClock } from "@testing/factories/clock.factory";
import { PICTURE_WAIT_MS } from "../constants/people-row.constants";
import { picturesReady } from "./pictures-ready.util";

/** Pictures that decode when told to, by address: `done(address)` or `fail(address)`. */
function fakePictures() {
  const pending = new Map<string, { done: () => void; fail: () => void }>();
  class FakeImage {
    src = "";
    decode() {
      return new Promise<void>((done, fail) => pending.set(this.src, { done, fail: () => fail(new Error("broken")) }));
    }
  }
  vi.stubGlobal("Image", FakeImage);
  return { done: (a: string) => pending.get(a)?.done(), fail: (a: string) => pending.get(a)?.fail(), pending };
}

it("waits for every picture to decode", async () => {
  const pictures = fakePictures();
  let ready = false;
  void picturesReady(["/face.webp", "/banner.webp"]).then(() => (ready = true));
  await Promise.resolve();
  pictures.done("/face.webp");
  await Promise.resolve();
  expect(ready).toBe(false);
  pictures.done("/banner.webp");
  await vi.waitFor(() => expect(ready).toBe(true));
});

it("counts a picture that fails as done", async () => {
  const pictures = fakePictures();
  const ready = picturesReady(["/broken.webp"]);
  await Promise.resolve();
  pictures.fail("/broken.webp");
  await expect(ready).resolves.toBeUndefined();
});

it("has nothing to wait for without addresses", async () => {
  fakePictures();
  await expect(picturesReady([null, undefined])).resolves.toBeUndefined();
});

it("stops waiting for a picture that never loads", async () => {
  onFakeClock();
  fakePictures();
  let ready = false;
  void picturesReady(["/stuck.webp"]).then(() => (ready = true));
  await vi.advanceTimersByTimeAsync(PICTURE_WAIT_MS - 1);
  expect(ready).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  expect(ready).toBe(true);
});
