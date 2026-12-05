import { act, renderHook } from "@testing-library/react";
import type { KeyboardEvent, PointerEvent } from "react";
import { expect, it, vi } from "vitest";
import type { Account } from "@services/xove-api-service";
import type { AccountsChange } from "../../../types/my-profile.types";
import { useAccountOrder } from "./use-account-order.hook";

const a = (network: Account["network"]): Account => ({ network, handle: "v", url: null });
/** What the last change passed up makes of a list. */
const lastChange = (onChange: ReturnType<typeof vi.fn>, list: Account[]) =>
  (onChange.mock.lastCall as [AccountsChange])[0](list);
const key = (k: string) =>
  ({
    key: k,
    preventDefault: vi.fn(),
    currentTarget: { focus: vi.fn() },
  }) as unknown as KeyboardEvent<HTMLButtonElement>;

it("moves a row with the arrow keys, and ignores other keys", () => {
  const onChange = vi.fn();
  const accounts = [a("X"), a("STEAM")];
  const { result } = renderHook(() => useAccountOrder({ current: null }, accounts, onChange));

  result.current.onKeyDown(0)(key("ArrowDown"));
  expect(lastChange(onChange, accounts)).toEqual([a("STEAM"), a("X")]);
  result.current.onKeyDown(0)(key("Enter"));
  expect(onChange).toHaveBeenCalledTimes(1);
});

it("shows a drag as it goes, and passes the order up once, when it's dropped", async () => {
  const onChange = vi.fn().mockResolvedValue(undefined);
  const accounts = [a("X"), a("STEAM"), a("GITHUB")];
  const rows = [0, 1, 2].map((i) => ({ getBoundingClientRect: () => DOMRect.fromRect({ y: i * 50, height: 44 }) }));
  const list = { current: { children: rows } as unknown as HTMLOListElement };
  const { result } = renderHook(() => useAccountOrder(list, accounts, onChange));
  const at = (clientY: number) =>
    ({ clientY, pointerId: 1, currentTarget: {} }) as unknown as PointerEvent<HTMLButtonElement>;

  act(() => result.current.onPointerDown(0)(at(10)));
  act(() => result.current.onPointerMove(at(60)));
  act(() => result.current.onPointerMove(at(110)));
  expect(result.current.shown).toEqual([a("STEAM"), a("GITHUB"), a("X")]);
  expect(onChange).not.toHaveBeenCalled();

  await act(async () => result.current.onPointerUp());
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(lastChange(onChange, accounts)).toEqual([a("STEAM"), a("GITHUB"), a("X")]);
  expect(result.current.shown).toBe(accounts);
});
