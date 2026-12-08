import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { aProfile } from "../../../../../testing/factories/profile.factory";
import { codeOf, installFakeApi } from "../../../../../testing/fakes/api.fake";
import { PeopleCard } from "./people-card.component";

function setup(live = false) {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina", about: "Hi" })];
  const onFold = vi.fn();
  render(
    <MemoryRouter>
      <PeopleCard code={codeOf(7)} mine={false} live={live} onFold={onFold} />
    </MemoryRouter>,
  );
  return { onFold };
}

describe("a person's card, unfolded in the drawer", () => {
  it("shows grey shapes while the profile loads, then the profile, the focus on its name", async () => {
    setup();
    expect(screen.getByRole("status", { name: "Loading the profile" })).toBeInTheDocument();
    expect(await screen.findByRole("article", { name: "Marina's profile" })).toHaveTextContent("Hi");
    expect(screen.getByRole("button", { name: "Open Marina's profile" })).toHaveFocus();
  });

  it("folds back with its ✕, with Escape, or with a click on its banner", async () => {
    const { onFold } = setup();
    await screen.findByRole("article", { name: "Marina's profile" });
    await userEvent.click(screen.getByRole("button", { name: "Fold Marina's profile" }));
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByTestId("people-card-top"));
    expect(onFold).toHaveBeenCalledTimes(3);
  });

  it("rings the picture when they're live, as their row does", async () => {
    setup(true);
    const card = await screen.findByRole("article", { name: "Marina's profile" });
    expect(card.querySelector("[data-ring]")).not.toBeNull();
  });
});
