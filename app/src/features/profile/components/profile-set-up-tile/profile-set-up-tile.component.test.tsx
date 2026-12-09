import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileSetUpTile } from "./profile-set-up-tile.component";

it("says what it holds, and opens its editor when pressed", async () => {
  const onOpen = vi.fn();
  render(
    <ProfileSetUpTile
      kind="banner"
      label="Banner"
      words="Drawn from your code"
      set={false}
      thumb={null}
      onOpen={onOpen}
    />,
  );
  const tile = screen.getByRole("button", { name: /^Banner/ });
  expect(tile).toHaveTextContent("Drawn from your code");
  expect(tile).not.toHaveAttribute("data-set");
  await userEvent.click(tile);
  expect(onOpen).toHaveBeenCalledOnce();
});
