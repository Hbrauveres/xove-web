import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { HeaderPersonRow } from "./header-person-row.component";

const ana = { id: "P0000003", name: "Ana", hue: 300, online: true };
const row = (mine: boolean, onProfile = vi.fn()) =>
  render(
    <HeaderPersonRow person={ana} mine={mine} onAir={false} talking={false} note="" kinds={[]} onProfile={onProfile} />,
  );

it("opens the person's profile from the row", async () => {
  const onProfile = vi.fn();
  row(false, onProfile);

  const button = screen.getByRole("button", { name: /^Ana's profile:/ });
  await userEvent.click(button);

  expect(onProfile).toHaveBeenCalledWith(button);
});

it("marks my own row and names it my profile", () => {
  row(true);

  expect(screen.getByRole("button", { name: /^Your profile:/ })).toHaveTextContent("Ana (you)");
});
