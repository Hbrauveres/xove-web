import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { aRoomSession } from "../../../../../testing/factories/room-session.factory";
import { installFakeApi } from "../../../../../testing/fakes/api.fake";
import { CHAT_NOT_YET } from "./constants/people-drawer.constants";
import { PeopleDrawer } from "./people-drawer.component";

function setup(open = true) {
  installFakeApi();
  const onFold = vi.fn();
  const facts = aRoomSession({ people: { seats: { total: 20, taken: 1, waiting: 0 } } }).people;
  render(
    <MemoryRouter>
      <PeopleDrawer open={open} step={open ? "open" : "folded"} facts={facts} onFold={onFold} onCardShown={() => {}} />
    </MemoryRouter>,
  );
  return { onFold };
}

describe("the people drawer", () => {
  it("is the people in this room, its header the People | Chat switch, People first with its count", () => {
    setup();
    const drawer = screen.getByRole("complementary", { name: "People in this room" });
    expect(drawer).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "People 1", selected: true })).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "Seats taken" })).toBeInTheDocument();
  });

  it("says the chat isn't available yet", async () => {
    setup();
    await userEvent.click(screen.getByRole("tab", { name: "Chat" }));
    expect(screen.getByText(CHAT_NOT_YET)).toBeVisible();
  });

  it("folds with its up arrow", async () => {
    const { onFold } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Fold the people" }));
    expect(onFold).toHaveBeenCalledTimes(1);
  });

  it("can't be reached while it's folded", () => {
    setup(false);
    expect(screen.queryByRole("complementary", { name: "People in this room" })).toBeNull();
  });
});
