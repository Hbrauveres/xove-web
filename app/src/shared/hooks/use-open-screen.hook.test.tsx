import { PAGE_LOAD } from "@shared/constants/page-load.constants";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, useLocation } from "react-router";
import { expect, it } from "vitest";
import { useOpenScreen } from "./use-open-screen.hook";

function openFrom(entry: string | { pathname: string; state: unknown }) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[entry]}>{children}</MemoryRouter>
  );
  return renderHook(() => ({ open: useOpenScreen(), location: useLocation() }), { wrapper });
}

it("opens a screen over the room, keeping the room and the box it grows from", () => {
  const { result } = openFrom("/room");
  const box = { left: 1, top: 2, width: 3, height: 4 };

  act(() => result.current.open("/u/P0000002", box));

  expect(result.current.location.pathname).toBe("/u/P0000002");
  expect(result.current.location.state).toEqual({
    underneath: { pathname: "/room", search: "", hash: "" },
    load: PAGE_LOAD,
    from: box,
  });
});

it("opens a screen alone from a screen opened alone", () => {
  const { result } = openFrom("/admin");

  act(() => result.current.open("/u/P0000002"));

  expect(result.current.location.pathname).toBe("/u/P0000002");
  expect(result.current.location.state).toBeNull();
});
