import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { ProfileView } from "./profile-view.component";

const marina = () =>
  aProfile({
    name: "Marina",
    about: "Friday games.",
    previousNames: ["Mari"],
    accounts: [{ network: "STEAM", handle: "marina", url: null }],
  });

it("shows someone's profile with no way to change it", () => {
  render(<ProfileView profile={marina()} mine={false} />);

  expect(screen.getByRole("article", { name: "Marina's profile" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1, name: "Marina" })).toBeInTheDocument();
  expect(screen.getByText("Friday games.")).toBeInTheDocument();
  expect(screen.getByRole("list", { name: "Find me on" })).toHaveTextContent("marina Steam");
  expect(screen.queryByRole("button", { name: "Edit profile" })).not.toBeInTheDocument();
});

it("leaves out About and Find me on when there's nothing", () => {
  render(<ProfileView profile={aProfile({ name: "Rafa" })} mine={false} />);

  expect(screen.queryByText("About")).not.toBeInTheDocument();
  expect(screen.queryByText("Find me on")).not.toBeInTheDocument();
});

it("on my own, edits", async () => {
  const onEdit = vi.fn();
  render(<ProfileView profile={marina()} mine onEdit={onEdit} />);

  await userEvent.click(screen.getByRole("button", { name: "Edit profile" }));
  expect(onEdit).toHaveBeenCalled();
});
