import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { ProfileName } from "./profile-name.component";

it("shows no arrow for someone who never renamed", () => {
  render(<ProfileName name="Marina" previousNames={[]} place="popup" />);

  expect(screen.getByRole("heading", { level: 2, name: "Marina" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Previous names" })).not.toBeInTheDocument();
});

it("opens the previous names, and closes them with Escape", async () => {
  render(<ProfileName name="Rafa" previousNames={["Rafinha", "rafa_gg"]} place="popup" />);

  await userEvent.click(screen.getByRole("button", { name: "Previous names" }));
  expect(screen.getByRole("region", { name: "Previous names" })).toHaveTextContent("Rafinharafa_gg");

  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("dialog", { name: "Previous names" })).not.toBeInTheDocument();
});
