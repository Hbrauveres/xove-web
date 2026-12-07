import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PartLocks, PaletteRoll } from "@shared/types/banner-palette.types";
import { ProfileBannerColours } from "./profile-banner-colours.component";
import type { ProfileBannerColoursProps } from "./types/profile-banner-colours.types";

const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const palette = (count: number, locks: PartLocks[] = [open(), open(), open()]): PaletteRoll => ({
  count,
  locks,
  colours: [
    { colour: "#7b3fd6", strength: 70, x: 20, y: 30 },
    { colour: "#e0744a", strength: 80, x: 70, y: 40 },
    { colour: "#c23d78", strength: 55, x: 45, y: 60 },
  ],
});
const tab = (props: Partial<ProfileBannerColoursProps> = {}) =>
  render(
    <ProfileBannerColours
      palette={palette(2)}
      onCount={() => undefined}
      onRoll={() => undefined}
      onColour={() => undefined}
      onStrength={() => undefined}
      onLock={() => undefined}
      {...props}
    />,
  );

describe("the Colours tab", () => {
  it("shows all three colours, greying the ones past the Palette's count", () => {
    tab();
    expect(screen.getByRole("button", { name: "Colour 1" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Colour 2" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Colour 3" })).toBeDisabled();
  });

  it("sets the count, and has no Type to choose", async () => {
    const onCount = vi.fn();
    tab({ onCount });
    await userEvent.click(
      within(screen.getByRole("radiogroup", { name: "Palette" })).getByRole("radio", { name: "3" }),
    );
    expect(onCount).toHaveBeenCalledWith(3);
    expect(screen.queryByRole("radiogroup", { name: "Type" })).toBeNull();
    expect(screen.queryByText("Bars")).toBeNull();
  });

  it("rolls the dice, and greys them, saying why, when everything is kept", async () => {
    const onRoll = vi.fn();
    const { rerender } = tab({ onRoll });
    await userEvent.click(screen.getByRole("button", { name: "Random colours" }));
    expect(onRoll).toHaveBeenCalledOnce();
    const kept = { colour: true, strength: true, place: true };
    rerender(
      <ProfileBannerColours
        palette={palette(2, [kept, kept, open()])}
        onCount={() => undefined}
        onRoll={onRoll}
        onColour={() => undefined}
        onStrength={() => undefined}
        onLock={() => undefined}
      />,
    );
    const dice = screen.getByRole("button", { name: "Random colours" });
    expect(dice).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(dice);
    expect(onRoll).toHaveBeenCalledOnce();
    fireEvent.focus(dice);
    expect(await screen.findByText("Everything is kept. Unlock something to roll.")).toBeInTheDocument();
  });

  it("passes each row's changes on with its place", async () => {
    const onStrength = vi.fn();
    const onLock = vi.fn();
    tab({ onStrength, onLock });
    fireEvent.change(screen.getByRole("slider", { name: "Colour 2's strength" }), { target: { value: "40" } });
    await userEvent.click(screen.getByRole("button", { name: "Keep colour 2" }));
    expect(onStrength).toHaveBeenCalledWith(1, 40);
    expect(onLock).toHaveBeenCalledWith(1, "colour");
  });
});
