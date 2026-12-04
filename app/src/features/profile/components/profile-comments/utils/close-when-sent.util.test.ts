import { expect, it, vi } from "vitest";
import { closeWhenSent } from "./close-when-sent.util";

it("closes the box when the send worked, and answers nothing", async () => {
  const close = vi.fn();
  await expect(closeWhenSent(Promise.resolve(null), close)).resolves.toBeNull();
  expect(close).toHaveBeenCalledTimes(1);
});

it("keeps the box open when the send was refused, and answers why", async () => {
  const close = vi.fn();
  await expect(closeWhenSent(Promise.resolve("Too long"), close)).resolves.toBe("Too long");
  expect(close).not.toHaveBeenCalled();
});
