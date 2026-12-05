import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { NAME_LENGTH } from "../../constants/profile-words.constants";
import { ProfileNameField } from "./profile-name-field.component";

const mine = (left: number) => ({
  profile: aProfile({ name: "Veres" }),
  nameChangesLeft: left,
  nextNameChangeAt: new Date(2026, 11, 3, 14, 52).toISOString(),
});
const field = (name: string, left = 3) => render(<ProfileNameField mine={mine(left)} name={name} onName={() => {}} />);

it("says what any name may be and how many changes are left, while this one is fine", () => {
  field("Veres 🎮", 2);

  expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription(
    "Anyone can use any name. 2 changes left (3 every 30 minutes).",
  );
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
  const name = screen.getByRole("textbox", { name: "Name" });
  expect(name).not.toBeInvalid();
  expect(name).toHaveAccessibleDescription(/^You've changed your name 3 times in 30 minutes\. Next change at /);
});
