import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { expect, it, vi } from "vitest";
import type { Friend } from "../../../types/room-view.types";
import { IN_PAGE, LONG_NAME, laidOutCut, restOn, tipShown } from "../../../../../testing/factories/cut-name.factory";
import { StageWatchersList } from "./stage-watchers-list.component";

const many = (n: number): Friend[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `P000000${i}`,
    name: i === 3 ? "Duda" : `Person ${i}`,
    hue: i,
    online: true,
  }));

const list = (watchers: Friend[], onProfile = vi.fn()) =>
  render(
    <StageWatchersList
      open
      onClose={vi.fn()}
      anchor={createRef()}
      sharerName="Marina"
      watchers={watchers}
      meId="P0000000"
      onProfile={onProfile}
    />,
  );

it("has no field for a few, and opens a person's profile from their row", async () => {
  const onProfile = vi.fn();
  list(many(3), onProfile);

  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  const row = screen.getByRole("button", { name: /^Person 1's profile:/ });
  await userEvent.click(row);

  expect(onProfile).toHaveBeenCalledWith("P0000001", row);
});

it("finds a name past 8 watching", async () => {
  list(many(9));

  await userEvent.type(screen.getByRole("searchbox", { name: "Find a name" }), "du");

  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  expect(screen.getByRole("listitem")).toHaveTextContent("Duda");
});

it("says a cut name whole in its row's tooltip", () => {
  vi.useFakeTimers();
  list([{ id: "P0000005", name: LONG_NAME, hue: 5, online: true }]);
  laidOutCut(screen.getByText(LONG_NAME, IN_PAGE));
  restOn(screen.getByRole("button", { name: /profile:/ }));
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});
