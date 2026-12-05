import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PartLocks } from "@shared/types/banner-palette.types";
import { ProfileColourRow } from "./profile-colour-row.component";
import type { ProfileColourRowProps } from "./types/profile-colour-row.types";

const locks = (kept: Partial<PartLocks> = {}): PartLocks => ({ colour: false, strength: false, place: false, ...kept });
const row = (props: Partial<ProfileColourRowProps> = {}) =>
  render(
    <ProfileColourRow
      index={0}
      colour={{ colour: "#7b3fd6", strength: 70, x: 20, y: 30 }}
      locks={locks()}
      unused={false}
      plain={false}
      onColour={() => undefined}
      onStrength={() => undefined}
      onLock={() => undefined}
      {...props}
    />,
  );

describe("a colour's row", () => {
  it("opens Xovê's colour picker from its swatch, and sets the colour picked", async () => {
    const onColour = vi.fn();
    row({ onColour });
    await userEvent.click(screen.getByRole("button", { name: "Colour 1" }));
    expect(screen.getByRole("button", { name: "Colour 1" })).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(screen.getByRole("button", { name: "Teal" }));
    expect(onColour).toHaveBeenCalledWith("#2fc1c9");
  });

  it("sets the strength by its slider", () => {
    const onStrength = vi.fn();
    row({ onStrength });
    fireEvent.change(screen.getByRole("slider", { name: "Colour 1's strength" }), { target: { value: "35" } });
    expect(onStrength).toHaveBeenCalledWith(35);
  });

  it("can't change a locked part by hand, and shows its lock shut", async () => {
    row({ locks: locks({ colour: true, strength: true }) });
    await userEvent.click(screen.getByRole("button", { name: "Colour 1" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("slider", { name: "Colour 1's strength" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Keep colour 1" })).toHaveAttribute("aria-pressed", "true");
  });

  it("asks to lock the colour or the strength from their own locks", async () => {
    const onLock = vi.fn();
    row({ onLock });
    await userEvent.click(screen.getByRole("button", { name: "Keep colour 1" }));
    await userEvent.click(screen.getByRole("button", { name: "Keep colour 1's strength" }));
    expect(onLock.mock.calls).toEqual([["colour"], ["strength"]]);
  });

  it("is greyed in place past the Palette's count, and only its strength with one colour", () => {
    const { rerender } = row({ unused: true });
    for (const name of ["Colour 1", "Keep colour 1", "Keep colour 1's strength"])
      expect(screen.getByRole("button", { name })).toBeDisabled();
    expect(screen.getByRole("slider")).toBeDisabled();
    rerender(
      <ProfileColourRow
        index={0}
        colour={{ colour: "#7b3fd6", strength: 70, x: 20, y: 30 }}
        locks={locks()}
        unused={false}
        plain
        onColour={() => undefined}
        onStrength={() => undefined}
        onLock={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "Colour 1" })).toBeEnabled();
    expect(screen.getByRole("slider")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Keep colour 1's strength" })).toBeDisabled();
  });
});
