import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProfileBannerCover } from "./profile-banner-cover.component";
import type { CoverDots } from "./types/profile-banner-cover.types";

const dots = (count: number, lockedPlace: number[] = []): CoverDots => ({
  count,
  locks: [0, 1, 2].map((i) => ({ colour: false, strength: false, place: lockedPlace.includes(i) })),
  colours: [
    { colour: "#7b3fd6", strength: 70, x: 20, y: 80 },
    { colour: "#c23d78", strength: 55, x: 50, y: 50 },
    { colour: "#e0744a", strength: 80, x: 80, y: 20 },
  ],
});
const shown = (props: Partial<Parameters<typeof ProfileBannerCover>[0]> & { dots: CoverDots }) =>
  render(<ProfileBannerCover paint="#123456" onMove={() => undefined} onLockPlace={() => undefined} {...props} />);

describe("the editor's cover", () => {
  it("shows a numbered dot for each colour in use, where it sits, with its place lock", () => {
    shown({ dots: dots(2) });
    expect(screen.getAllByRole("button", { name: /^Colour \d's place$/ })).toHaveLength(2);
    const place = screen.getByRole("button", { name: "Colour 2's place" }).parentElement?.style;
    expect([place?.getPropertyValue("--x"), place?.getPropertyValue("--y")]).toEqual(["50%", "50%"]);
    expect(screen.getByRole("button", { name: "Keep colour 1's place" })).toHaveAttribute("aria-pressed", "false");
  });

  it("shows one colour's dot too: it moves its spotlight", () => {
    shown({ dots: dots(1) });
    expect(screen.getAllByRole("button", { name: /^Colour \d's place$/ })).toHaveLength(1);
  });

  it("has no dots on Image, and shows what it's given", () => {
    const { rerender } = shown({ dots: dots(2), plain: true });
    expect(screen.queryByRole("button")).toBeNull();
    rerender(
      <ProfileBannerCover paint="#123456" dots={dots(3)} plain onMove={() => undefined} onLockPlace={() => undefined}>
        <img alt="My banner" src="blob:banner" />
      </ProfileBannerCover>,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("img", { name: "My banner" })).toBeInTheDocument();
  });

  it("asks to lock a place from its lock, and shows only that colour's place locked", async () => {
    const onLockPlace = vi.fn();
    shown({ dots: dots(3, [2]), onLockPlace });
    expect(screen.getByRole("button", { name: "Keep colour 3's place" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Keep colour 1's place" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Colour 3's place" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Colour 1's place" })).not.toHaveAttribute("aria-disabled", "true");
    await userEvent.click(screen.getByRole("button", { name: "Keep colour 2's place" }));
    expect(onLockPlace).toHaveBeenCalledWith(1);
  });

  it("moves a dot by the arrow keys", async () => {
    const onMove = vi.fn();
    shown({ dots: dots(2), onMove });
    screen.getByRole("button", { name: "Colour 1's place" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(onMove.mock.lastCall?.[0][0]).toMatchObject({ x: 20, y: 81 });
  });
});
