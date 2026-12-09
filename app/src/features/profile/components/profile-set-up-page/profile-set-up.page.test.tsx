import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { aUser, installFakeApi } from "../../../../testing/fakes/api.fake";
import { renderApp } from "../../../../testing/factories/app-render.factory";
import { aProfile } from "../../../../testing/factories/profile.factory";
import { MY_CODE } from "../../../../testing/factories/person-code.factory";

/** A new member, still to set up, as Google named them. */
const newcomer = () => {
  const server = installFakeApi({
    me: aUser({ name: "Henrique Brauveres", code: MY_CODE, status: "MEMBER", setUp: true }),
  });
  vi.spyOn(imageService, "load").mockResolvedValue({ width: 3000, height: 1000, close: () => {} } as ImageBitmap);
  return server;
};
const step = () => screen.findByRole("region", { name: "Set up your profile" });

describe("Set up your profile", () => {
  it("comes before the room, with Google's name, the code, and what the picture and banner hold", async () => {
    newcomer();
    renderApp("/room");

    const card = await step();
    expect(within(card).getByRole("textbox", { name: "Name" })).toHaveValue("Henrique Brauveres");
    expect(card).toHaveTextContent("P000-0999");
    expect(within(card).getByRole("button", { name: /^Picture/ })).toHaveTextContent("Just your initial");
    expect(within(card).getByRole("button", { name: /^Banner/ })).toHaveTextContent("Drawn from your code");
  });

  it("says what the picture and banner hold once they're set", async () => {
    const server = newcomer();
    server.profiles = [
      aProfile({
        code: MY_CODE,
        name: "Henrique Brauveres",
        picture: "/p.webp",
        banner: "/b.webp",
        bannerShows: "image",
      }),
    ];
    renderApp("/set-up");

    const card = await step();
    expect(await within(card).findByText("Your photo", { selector: "[data-tile='picture'] *" })).toBeInTheDocument();
    expect(within(card).getByRole("button", { name: /^Banner/ })).toHaveTextContent("Your photo");
  });

  it("Continue saves the name typed and goes into the room", async () => {
    const server = newcomer();
    renderApp("/set-up");
    const user = userEvent.setup();

    const name = within(await step()).getByRole("textbox", { name: "Name" });
    await user.clear(name);
    await user.type(name, "Rique");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByRole("button", { name: /(people|person) here/i })).toBeInTheDocument();
    expect(server.calls.find((c) => c.path === "/api/me/set-up")?.body).toEqual({ name: "Rique" });
  });

  it("says what's wrong with a name, as the profile does, and keeps Continue from sending it", async () => {
    const server = newcomer();
    renderApp("/set-up");
    const user = userEvent.setup();

    const name = within(await step()).getByRole("textbox", { name: "Name" });
    await user.clear(name);
    await user.type(name, "R");
    expect(screen.getByText("A name needs 2 to 32 characters.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    expect(server.calls.some((c) => c.path === "/api/me/set-up")).toBe(false);
  });

  it("opens each editor in the card's place, and Cancel brings the step back", async () => {
    newcomer();
    renderApp("/set-up");
    const user = userEvent.setup();

    await user.click(within(await step()).getByRole("button", { name: /^Picture/ }));
    expect(screen.getByRole("region", { name: "Your picture" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await user.click(within(await step()).getByRole("button", { name: /^Banner/ }));
    expect(screen.getByRole("region", { name: "Your banner" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(await step()).toBeInTheDocument();
  });

  it("lets its glow follow the banner being edited", async () => {
    newcomer();
    const { container } = renderApp("/set-up");
    const user = userEvent.setup();

    await user.click(within(await step()).getByRole("button", { name: /^Banner/ }));
    const glow = () => container.querySelector<HTMLElement>("[data-glow]")?.style.getPropertyValue("--glow-paint");
    const before = glow();
    expect(before).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Random colours" }));
    expect(glow()).not.toBe(before);
  });
});
