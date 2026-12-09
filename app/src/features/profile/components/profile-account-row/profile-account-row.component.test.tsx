import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileAccountRow } from "./profile-account-row.component";

const grip = { onPointerDown: vi.fn(), onPointerMove: vi.fn(), onPointerUp: vi.fn(), onKeyDown: vi.fn() };

const row = (ordering: boolean, onChange = vi.fn(), onRemove = vi.fn()) =>
  render(
    <ul>
      <ProfileAccountRow
        account={{ network: "STEAM", handle: "Veres", url: null }}
        place={2}
        of={3}
        pastPopup={false}
        ordering={ordering}
        shift={{ y: 0, held: false, snap: false }}
        grip={grip}
        onChange={onChange}
        onRemove={onRemove}
      />
    </ul>,
  );

it("at rest shows the name and link, changes or removes, and has no grip", async () => {
  const onChange = vi.fn();
  const onRemove = vi.fn();
  row(false, onChange, onRemove);
  expect(screen.getByRole("listitem")).toHaveTextContent("Veresno link");
  expect(screen.queryByRole("button", { name: /^Move / })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Change Steam" }));
  await userEvent.click(screen.getByRole("button", { name: "Remove Steam" }));
  expect(onChange).toHaveBeenCalled();
  expect(onRemove).toHaveBeenCalled();
});

it("while ordering is one button named with its place, the arrow keys passed to it, no change or remove", async () => {
  row(true);
  const move = screen.getByRole("button", { name: "Move Steam, 2 of 3" });
  expect(move).toHaveTextContent("Veresno link");
  expect(screen.queryByRole("button", { name: "Change Steam" })).toBeNull();
  move.focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(grip.onKeyDown).toHaveBeenCalled();
});
