import { aProfile } from "../../../testing/factories/profile.factory";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { ProfileCard } from "./profile-card.component";

it("shows who it is, what they wrote and where to find them, never their code", () => {
  render(
    <ProfileCard
      profile={aProfile({
        code: "K7Q4M2XP",
        name: "Marina",
        about: "Plays too much Valorant.",
        accounts: [{ network: "DISCORD", handle: "marina", url: null }],
      })}
      mine={false}
    />,
  );

  const card = screen.getByRole("article", { name: "Marina's profile" });
  expect(screen.getByRole("heading", { name: "Marina" })).toBeInTheDocument();
  expect(card).toHaveTextContent("Plays too much Valorant.");
  expect(screen.getByRole("button", { name: "Copy Marina's Discord name, marina" })).toBeInTheDocument();
  expect(card).not.toHaveTextContent("K7Q4");
});

it("on my own, offers to edit instead of opening my page", () => {
  render(<ProfileCard profile={aProfile({ name: "Veres" })} mine />);

  expect(screen.getByRole("article", { name: "Your profile" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Edit your profile" })).toBeInTheDocument();
});
