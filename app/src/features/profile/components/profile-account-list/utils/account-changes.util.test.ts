import { expect, it } from "vitest";
import type { Account } from "@services/xove-api-service";
import { inOrderOf, movingBy, putting, removing } from "./account-changes.util";

const a = (network: Account["network"], handle = "v"): Account => ({ network, handle, url: null });

it("puts an account in its network's place, or a new network at the end", () => {
  expect(putting(a("STEAM", "w"))([a("STEAM"), a("X")])).toEqual([a("STEAM", "w"), a("X")]);
  expect(putting(a("GITHUB"))([a("STEAM")])).toEqual([a("STEAM"), a("GITHUB")]);
});

it("removes by network, on the list as it now is", () => {
  expect(removing(a("STEAM"))([a("X"), a("STEAM"), a("GITHUB")])).toEqual([a("X"), a("GITHUB")]);
  expect(removing(a("STEAM"))([a("X")])).toEqual([a("X")]);
});

it("moves from where the account now is, so two presses move it two places", () => {
  const down = movingBy(a("X"), 1);
  expect(down(down([a("X"), a("STEAM"), a("GITHUB")]))).toEqual([a("STEAM"), a("GITHUB"), a("X")]);
  expect(movingBy(a("X"), -1)([a("X"), a("STEAM")])).toEqual([a("X"), a("STEAM")]);
  expect(movingBy(a("X"), 1)([a("STEAM")])).toEqual([a("STEAM")]);
});

it("orders by the dropped order, keeping one removed meanwhile out", () => {
  const dropped = [a("GITHUB"), a("X"), a("STEAM")];
  expect(inOrderOf(dropped)([a("X"), a("GITHUB")])).toEqual([a("GITHUB"), a("X")]);
  expect(inOrderOf(dropped)([a("TWITCH"), a("STEAM"), a("X")])).toEqual([a("X"), a("STEAM"), a("TWITCH")]);
});
