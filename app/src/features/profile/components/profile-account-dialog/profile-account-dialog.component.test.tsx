import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { LINK_HTTPS } from "../../constants/profile-words.constants";
import { ProfileAccountDialog } from "./profile-account-dialog.component";

it("adds an account: the network, the name there and a link", async () => {
  const onDone = vi.fn();
  render(<ProfileAccountDialog account={null} taken={["X"]} onClose={() => {}} onDone={onDone} />);

  expect(screen.getByRole("radio", { name: "X" })).toBeDisabled();
  await userEvent.click(screen.getByRole("radio", { name: "YouTube" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Your name on YouTube" }), " @veresplays ");
  await userEvent.type(screen.getByRole("textbox", { name: "Link (optional)" }), "https://youtube.com/@veresplays");
  await userEvent.click(screen.getByRole("button", { name: "Add" }));

  expect(onDone).toHaveBeenCalledWith({
    network: "YOUTUBE",
    handle: "@veresplays",
    url: "https://youtube.com/@veresplays",
  });
});

it("takes only https links, and needs the name there", async () => {
  const onDone = vi.fn();
  render(<ProfileAccountDialog account={null} taken={[]} onClose={() => {}} onDone={onDone} />);

  await userEvent.click(screen.getByRole("radio", { name: "Twitch" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Link (optional)" }), "http://twitch.tv/v");
  await userEvent.click(screen.getByRole("button", { name: "Add" }));

  expect(screen.getByText(LINK_HTTPS)).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Your name on Twitch" })).toHaveAttribute("aria-invalid", "true");
  expect(onDone).not.toHaveBeenCalled();
});

it("changes an account with its network fixed, a link left out kept as none", async () => {
  const onDone = vi.fn();
  render(
    <ProfileAccountDialog
      account={{ network: "STEAM", handle: "veres", url: "https://steamcommunity.com/id/veres" }}
      taken={["STEAM"]}
      onClose={() => {}}
      onDone={onDone}
    />,
  );

  expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
  await userEvent.clear(screen.getByRole("textbox", { name: "Link (optional)" }));
  await userEvent.click(screen.getByRole("button", { name: "Done" }));

  expect(onDone).toHaveBeenCalledWith({ network: "STEAM", handle: "veres", url: null });
});
