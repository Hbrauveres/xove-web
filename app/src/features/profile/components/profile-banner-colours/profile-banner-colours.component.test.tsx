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
      onColour={() => undefined}
      onStrength={() => undefined}
      onLock={() => undefined}
      {...props}
    />,
  );

describe("the Colours tab", () => {
  it("shows only the colours in use, their strength included with one colour", () => {
    const { rerender } = tab();
    expect(screen.getAllByRole("button", { name: /^Colour \d$/ }).map((b) => b.getAttribute("aria-label"))).toEqual([
      "Colour 1",
      "Colour 2",
    ]);
    rerender(
      <ProfileBannerColours
        palette={palette(1)}
        onCount={() => undefined}
        onColour={() => undefined}
        onStrength={() => undefined}
        onLock={() => undefined}
      />,
    );
    expect(screen.getAllByRole("button", { name: /^Colour \d$/ })).toHaveLength(1);
    expect(screen.getByRole("slider", { name: "Colour 1's strength" })).toBeEnabled();
    expect(screen.getByText("Drag a colour to move it.")).toBeVisible();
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

  it("leaves the dice to the card's bottom row", () => {
    tab();
    expect(screen.queryByRole("button", { name: "Random colours" })).toBeNull();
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
