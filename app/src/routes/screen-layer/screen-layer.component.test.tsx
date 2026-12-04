import { PAGE_LOAD } from "@shared/constants/page-load.constants";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { expect, it, vi } from "vitest";
import { floatingStore } from "@shared/stores/floating-store";
import { ScreenLayer } from "./screen-layer.component";

const room = { pathname: "/room", search: "", hash: "" };

const layerOver = () =>
  render(
    <MemoryRouter
      initialEntries={["/room", { pathname: "/admin", state: { underneath: room, load: PAGE_LOAD } }]}
      initialIndex={1}
    >
      <Routes>
        <Route path="/room" element={<p>the room</p>} />
        <Route
          path="/admin"
          element={
            <ScreenLayer title="Admin">
              <p>lists</p>
            </ScreenLayer>
          }
        />
      </Routes>
    </MemoryRouter>,
  );

it("goes back one step with its arrow", async () => {
  layerOver();

  expect(screen.getByRole("dialog", { name: "Admin" })).toHaveTextContent("lists");
  await userEvent.click(screen.getByRole("button", { name: "Back" }));

  expect(screen.getByText("the room")).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("leaves fullscreen as it opens: a layer can't show inside it", () => {
  const exitFullscreen = vi.fn().mockResolvedValue(undefined);
  // jsdom has no fullscreen: this test gives the page one, and takes it away after.
  Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => document.body });
  Object.defineProperty(document, "exitFullscreen", { configurable: true, value: exitFullscreen });
  try {
    act(() => void layerOver());

    expect(exitFullscreen).toHaveBeenCalled();
  } finally {
    Reflect.deleteProperty(document, "fullscreenElement");
    Reflect.deleteProperty(document, "exitFullscreen");
  }
});

it("closes what floated over the room as it opens", () => {
  const close = vi.fn();
  const floating = {
    kind: "opened" as const,
    close: () => (floatingStore.remove(floating), close()),
    area: () => null,
  };
  floatingStore.add(floating);

  layerOver();

  expect(close).toHaveBeenCalled();
});
