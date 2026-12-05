import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { Account } from "@services/xove-api-service";
import type { AccountsChange } from "../../../types/my-profile.types";
import { useAccountEdits } from "./use-account-edits.hook";

const a = (network: Account["network"], handle = "v"): Account => ({ network, handle, url: null });
/** What the last change passed up makes of a list. */
const lastChange = (onChange: ReturnType<typeof vi.fn>, list: Account[]) =>
  (onChange.mock.lastCall as [AccountsChange])[0](list);

it("adds a new network at the end and changes one in its place, closing the dialog", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useAccountEdits(onChange));

  act(() => result.current.change(a("STEAM")));
  expect(result.current.open).toEqual(a("STEAM"));
  act(() => result.current.put(a("STEAM", "w")));
  expect(lastChange(onChange, [a("STEAM"), a("TWITCH")])).toEqual([a("STEAM", "w"), a("TWITCH")]);
  expect(result.current.open).toBeNull();

  act(() => result.current.put(a("GITHUB")));
  expect(lastChange(onChange, [a("STEAM")])).toEqual([a("STEAM"), a("GITHUB")]);
});

it("removes only once asked, and Keep removes nothing", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useAccountEdits(onChange));

  act(() => result.current.ask(a("STEAM")));
  expect(result.current.asking).toEqual(a("STEAM"));
  act(() => result.current.keep());
  expect(onChange).not.toHaveBeenCalled();

  act(() => result.current.ask(a("STEAM")));
  act(() => result.current.remove(a("STEAM")));
  expect(lastChange(onChange, [a("STEAM"), a("TWITCH")])).toEqual([a("TWITCH")]);
  expect(result.current.asking).toBeNull();
});

it("keeps its calls the same from one render to the next", () => {
  const onChange = vi.fn();
  const { result, rerender } = renderHook(() => useAccountEdits(onChange));
  const first = result.current;

  rerender();

  expect(result.current).toBe(first);
});
