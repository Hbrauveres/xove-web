import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useAccountForm } from "./use-account-form.hook";

it("gives nothing until a network and the name there are set, then the account tidied", () => {
  const { result } = renderHook(() => useAccountForm(null));
  // Nothing is said wrong before Add is tried.
  expect(result.current.wrongHandle).toBeNull();

  act(() => result.current.setNetwork("GITHUB"));
  act(() => {
    expect(result.current.done()).toBeNull();
  });
  expect(result.current.wrongHandle).not.toBeNull();
  act(() => result.current.setHandle("  Hbrauveres "));
  act(() => {
    expect(result.current.done()).toEqual({ network: "GITHUB", handle: "Hbrauveres", url: null });
  });
});
