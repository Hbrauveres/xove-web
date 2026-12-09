import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { Account } from "@services/xove-api-service";
import { aProfile } from "../../../testing/factories/profile.factory";
import { adminViewStore } from "@shared/stores/admin-view-store";
import { AuthProvider } from "@shared/stores/auth-store";
import { aUser, installFakeApi } from "../../../testing/fakes/api.fake";
import { ProfileCard } from "./profile-card.component";

it("shows who it is, what they wrote and where to find them, with no icons and never their code", () => {
  render(
    <ProfileCard
      profile={aProfile({
        code: "K7Q4M2XP",
        name: "Marina",
        about: "Plays too much Valorant.",
        accounts: [{ network: "DISCORD", handle: "marina", url: null }],
      })}
      mine={false}
      onOpen={vi.fn()}
    />,
  );

  const card = screen.getByRole("article", { name: "Marina's profile" });
  expect(screen.getByRole("heading", { name: "Marina" })).toBeInTheDocument();
  expect(card).toHaveTextContent("Plays too much Valorant.");
  expect(screen.getByRole("button", { name: "Copy Marina's Discord name, marina" })).toBeInTheDocument();
  for (const icon of ["Copy profile code", "Open Marina's page", "Edit your profile"])
    expect(screen.queryByRole("button", { name: icon })).not.toBeInTheDocument();
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
  expect(card).not.toHaveTextContent("K7Q4");
});

it("opens the full profile from the name, and from +N past the first accounts", async () => {
  const onOpen = vi.fn();
  const networks: Account["network"][] = ["DISCORD", "STEAM", "TWITCH", "YOUTUBE", "INSTAGRAM", "X", "TIKTOK"];
  render(
    <ProfileCard
      profile={aProfile({ name: "Marina", accounts: networks.map((network) => ({ network, handle: "m", url: null })) })}
      mine={false}
      onOpen={onOpen}
    />,
  );
  const user = userEvent.setup();

  await user.click(within(screen.getByRole("heading", { name: "Marina" })).getByRole("button"));
  await user.click(screen.getByRole("button", { name: "2 more on Marina's profile" }));

  expect(screen.getByRole("button", { name: "Open Marina's profile" })).toBeInTheDocument();
  expect(onOpen).toHaveBeenCalledTimes(2);
});

it("on my own, the name says it opens mine, its name holding the name it shows", () => {
  render(<ProfileCard profile={aProfile({ name: "Veres" })} mine onOpen={vi.fn()} />);

  expect(screen.getByRole("article", { name: "Your profile" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Open your profile, Veres" })).toBeInTheDocument();
});

it("draws the banner from the colours they saved, when those show", () => {
  const colours = { type: "spots" as const, colours: [{ colour: "#2fc1c9", strength: 100, x: 20, y: 30 }] };
  const { container } = render(
    <ProfileCard
      profile={aProfile({ code: "K7Q4M2XP", name: "Marina", bannerColours: colours, bannerShows: "colours" })}
      mine={false}
      onOpen={vi.fn()}
    />,
  );
  expect(container.querySelector("[data-banner]")?.getAttribute("style")).toContain("--banner-paint: #2fc1c9");
});

it("shows the names they hid only with the admin view on, marked hidden", async () => {
  installFakeApi({ me: aUser({ admin: true }) });
  const profile = aProfile({ name: "Marina", previousNames: ["Mari"], hiddenNames: ["Nina"] });
  render(
    <AuthProvider>
      <ProfileCard profile={profile} mine={false} onOpen={vi.fn()} />
    </AuthProvider>,
  );
  await screen.findByRole("heading", { name: "Marina" });
  await act(async () => {});

  await userEvent.click(screen.getByRole("button", { name: "Previous names" }));
  expect(screen.getByText("Mari")).toBeInTheDocument();
  expect(screen.queryByText("Nina")).not.toBeInTheDocument();

  act(() => adminViewStore.set(true));
  expect(screen.getByText("Nina")).toBeInTheDocument();
  expect(screen.getByText("hidden")).toBeInTheDocument();
});

it("rings the picture of someone live, green while my voice is sent, and nobody else's", () => {
  const { container, rerender } = render(<ProfileCard profile={aProfile({ name: "Marina" })} mine={false} />);
  expect(container.querySelector("[data-ring]")).toBeNull();
  rerender(<ProfileCard profile={aProfile({ name: "Marina" })} mine={false} live />);
  expect(container.querySelector("[data-ring]")).not.toBeNull();
  expect(container.querySelector("[data-talking]")).toBeNull();
  rerender(<ProfileCard profile={aProfile({ name: "Marina" })} mine live talking />);
  expect(container.querySelector("[data-talking]")).not.toBeNull();
});
