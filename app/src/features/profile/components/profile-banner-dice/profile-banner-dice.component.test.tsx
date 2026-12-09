import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { PaletteRoll, PartLocks } from "@shared/types/banner-palette.types";
import { ProfileBannerDice } from "./profile-banner-dice.component";

const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const kept = (): PartLocks => ({ colour: true, strength: true, place: true });
const palette = (locks: PartLocks[]): PaletteRoll => ({
  count: 2,
  locks,
  colours: [
    { colour: "#7b3fd6", strength: 70, x: 20, y: 30 },
    { colour: "#e0744a", strength: 80, x: 70, y: 40 },
    { colour: "#c23d78", strength: 55, x: 45, y: 60 },
  ],
});

it("rolls, and greys itself, saying why, when everything in use is kept", async () => {
  const onRoll = vi.fn();
  const { rerender } = render(<ProfileBannerDice palette={palette([open(), open(), open()])} onRoll={onRoll} />);
  await userEvent.click(screen.getByRole("button", { name: "Random colours" }));
  expect(onRoll).toHaveBeenCalledOnce();

  rerender(<ProfileBannerDice palette={palette([kept(), kept(), open()])} onRoll={onRoll} />);
  const dice = screen.getByRole("button", { name: "Random colours" });
  expect(dice).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(dice);
  expect(onRoll).toHaveBeenCalledOnce();
  fireEvent.focus(dice);
  expect(await screen.findByText("Everything is kept. Unlock something to roll.")).toBeInTheDocument();
});
