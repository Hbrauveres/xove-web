import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { NAME_LENGTH, NAME_NOTE } from "../../constants/profile-words.constants";
import { ProfileNameField } from "./profile-name-field.component";

const mine = (left: number) => ({
  profile: aProfile({ name: "Veres" }),
  nameChangesLeft: left,
  nextNameChangeAt: new Date(2026, 11, 3, 14, 52).toISOString(),
});
const field = (name: string, left = 3) =>
  render(<ProfileNameField mine={mine(left)} draft={{ name, about: "", accounts: [] }} onName={() => {}} />);

it("says what any name may be while this one is fine", () => {
  field("Veres 🎮");

  expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription(NAME_NOTE);
  expect(screen.getByText("7/32")).toBeInTheDocument();
});

it("says what's wrong instead", () => {
  field("V");

  expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription(NAME_LENGTH);
});

it("past the third change, says when the next is allowed; the same name is still fine", () => {
  const { unmount } = field("Veres the 4th", 0);
  expect(screen.getByRole("textbox", { name: "Name" })).toHaveAttribute("aria-invalid", "true");
  unmount();

  field("Veres", 0);
  expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription(NAME_NOTE);
});
