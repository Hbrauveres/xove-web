import { renderHook } from "@testing-library/react";
import type { KeyboardEvent } from "react";
import { expect, it, vi } from "vitest";
import type { Account } from "@services/xove-api-service";
import { useAccountOrder } from "./use-account-order.hook";

const a = (network: Account["network"]): Account => ({ network, handle: "v", url: null });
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
  expect(onChange).toHaveBeenCalledWith([a("STEAM"), a("X")]);
  result.current.onKeyDown(0)(key("Enter"));
  expect(onChange).toHaveBeenCalledTimes(1);
});
