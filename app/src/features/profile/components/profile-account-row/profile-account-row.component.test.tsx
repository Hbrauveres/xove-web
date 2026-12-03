import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileAccountRow } from "./profile-account-row.component";

const grip = { onPointerDown: vi.fn(), onPointerMove: vi.fn(), onPointerUp: vi.fn(), onKeyDown: vi.fn() };

it("names its grip with its place, shows the name and link, and changes or removes", async () => {
  const onChange = vi.fn();
  const onRemove = vi.fn();
  render(
    <ul>
      <ProfileAccountRow
        account={{ network: "STEAM", handle: "Veres", url: null }}
        place={2}
        of={3}
        pastPopup={false}
        grip={grip}
        onChange={onChange}
        onRemove={onRemove}
      />
    </ul>,
  );

  expect(screen.getByRole("button", { name: "Move Steam, 2 of 3" })).toBeInTheDocument();
  expect(screen.getByRole("listitem")).toHaveTextContent("Veresno link");
  await userEvent.click(screen.getByRole("button", { name: "Change Steam" }));
  await userEvent.click(screen.getByRole("button", { name: "Remove Steam" }));
  expect(onChange).toHaveBeenCalled();
  expect(onRemove).toHaveBeenCalled();
});
