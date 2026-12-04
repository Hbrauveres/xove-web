import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileNetworkPicker } from "./profile-network-picker.component";

it("lists the 12 networks, those taken greyed, and picks one", async () => {
  const onPick = vi.fn();
  render(<ProfileNetworkPicker picked="STEAM" taken={["X"]} onPick={onPick} />);

  expect(screen.getAllByRole("radio")).toHaveLength(12);
  expect(screen.getByRole("radio", { name: "X" })).toBeDisabled();
  expect(screen.getByRole("radio", { name: "Steam" })).toBeChecked();
  await userEvent.click(screen.getByRole("radio", { name: "Bluesky" }));
  expect(onPick).toHaveBeenCalledWith("BLUESKY");
});
