import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { ProfileSetUpCard } from "./profile-set-up-card.component";
import type { ProfileSetUpCardProps } from "./types/profile-set-up-card.types";

const card = (props: Partial<ProfileSetUpCardProps> = {}) => {
  const calls = { onName: vi.fn(), onGo: vi.fn(), onOpen: vi.fn() };
  render(
    <ProfileSetUpCard
      profile={aProfile({ code: "P0000999" })}
      banner={null}
      name="Henrique"
      wrong={null}
      going={false}
      {...calls}
      {...props}
    />,
  );
  return calls;
};

it("shows the name typed with my code, passes typing on, and opens each tile's editor", async () => {
  const { onName, onOpen } = card();
  expect(screen.getByRole("region", { name: "Set up your profile" })).toHaveTextContent("HenriqueP000-0999");
  await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "!");
  expect(onName).toHaveBeenCalledWith("Henrique!");
  await userEvent.click(screen.getByRole("button", { name: /^Banner/ }));
  await userEvent.click(screen.getByRole("button", { name: /^Picture/ }));
  expect(onOpen.mock.calls).toEqual([["banner"], ["picture"]]);
});

it("says what's wrong under the name and keeps Continue from going", () => {
  const { onGo } = card({ wrong: "A name needs 2 to 32 characters." });
  expect(screen.getByText("A name needs 2 to 32 characters.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
  expect(onGo).not.toHaveBeenCalled();
});

it("Continue goes", async () => {
  const { onGo } = card();
  await userEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(onGo).toHaveBeenCalledOnce();
});
