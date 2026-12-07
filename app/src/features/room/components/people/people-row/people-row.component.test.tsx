import { act, render, screen } from "@testing-library/react";
import { useState } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { onFakeClock } from "@testing/factories/clock.factory";
import { aProfile } from "../../../../../testing/factories/profile.factory";
import { codeOf, installFakeApi } from "../../../../../testing/fakes/api.fake";
import { PeopleRow } from "./people-row.component";

afterEach(() => vi.useRealTimers());

const marina = { id: codeOf(7), name: "Marina", hue: 10, online: true };

/** Marina's row, opened and folded by its own presses. */
function Holder() {
  const [open, setOpen] = useState(false);
  return (
    <MemoryRouter>
      <PeopleRow
        person={marina}
        mine={false}
        live={false}
        line="Hanging around"
        open={open}
        onToggle={() => setOpen(!open)}
        onFolded={() => {}}
      />
    </MemoryRouter>
  );
}

function setup() {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina", about: "Hi" })];
  const user = onFakeClock();
  render(<Holder />);
  const settle = async () => {
    for (let i = 0; i < 6; i++) await act(async () => vi.runOnlyPendingTimers());
  };
  return { user, settle };
}

describe("a person's row in the drawer", () => {
  it("only lights when pointed at; a click unfolds their card in its place", async () => {
    const { user, settle } = setup();
    const row = screen.getByRole("button", { name: /Marina's profile/ });
    await user.hover(row);
    await settle();
    expect(screen.queryByRole("article")).toBeNull();
    await user.click(row);
    await settle();
    expect(screen.getByRole("article", { name: "Marina's profile" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Marina's profile:/ })).toBeNull();
  });

  it("folds back into the row, the focus back on it", async () => {
    const { user, settle } = setup();
    await user.click(screen.getByRole("button", { name: /Marina's profile/ }));
    await settle();
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByRole("button", { name: /Marina's profile/ })).toHaveFocus();
  });
});
