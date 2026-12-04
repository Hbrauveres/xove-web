import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { Account } from "@services/xove-api-service";
import { useAccountEdits } from "./use-account-edits.hook";

const steam: Account = { network: "STEAM", handle: "Veres", url: null };
const twitch: Account = { network: "TWITCH", handle: "veres_live", url: null };

it("adds a new network at the end and changes one in its place, closing the dialog", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useAccountEdits([steam, twitch], onChange));

  act(() => result.current.change(steam));
  act(() => result.current.put({ ...steam, handle: "Veres2" }));
  expect(onChange).toHaveBeenLastCalledWith([{ ...steam, handle: "Veres2" }, twitch]);
  expect(result.current.open).toBeNull();

  act(() => result.current.put({ network: "GITHUB", handle: "v", url: null }));
  expect(onChange).toHaveBeenLastCalledWith([steam, twitch, { network: "GITHUB", handle: "v", url: null }]);
});

it("removes only once asked, and Keep removes nothing", () => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useAccountEdits([steam, twitch], onChange));

  act(() => result.current.ask(steam));
  expect(result.current.asking).toBe(steam);
  act(() => result.current.keep());
  expect(onChange).not.toHaveBeenCalled();

  act(() => result.current.ask(steam));
  act(() => result.current.remove(steam));
  expect(onChange).toHaveBeenCalledWith([twitch]);
  expect(result.current.asking).toBeNull();
});
