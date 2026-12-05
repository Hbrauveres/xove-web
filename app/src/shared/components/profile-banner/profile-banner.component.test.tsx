import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { ProfileBanner } from "./profile-banner.component";

it("shows the banner's image, as decoration", () => {
  const { container } = render(
    <ProfileBanner banner="/api/people/K7Q4M2XP/banner?v=2" code="K7Q4M2XP" hue={15} size="card" />,
  );

  expect(container.querySelector("img")).toHaveAttribute("src", "/api/people/K7Q4M2XP/banner?v=2");
  expect(container.querySelector("img")).toHaveAttribute("alt", "");
});

it("with none, draws the person's own banner from their colour and code", () => {
  const { container } = render(<ProfileBanner banner={null} code="K7Q4M2XP" hue={150} size="screen" />);
  const other = render(<ProfileBanner banner={null} code="M8VD2HRP" hue={150} size="screen" />);

  const background = (container.firstElementChild as HTMLElement).style.background;
  expect(container.querySelector("img")).toBeNull();
  expect(background).toContain("linear-gradient");
  expect(background).not.toBe((other.container.firstElementChild as HTMLElement).style.background);
});

it("shows the saved colours instead of a kept picture when they're what shows", () => {
  const colours = { type: "spots" as const, colours: [{ colour: "#7b3fd6", strength: 70, x: 20, y: 30 }] };
  const { container } = render(
    <ProfileBanner
      banner="/api/people/K7Q4M2XP/banner?v=2"
      colours={colours}
      shows="colours"
      code="K7Q4M2XP"
      hue={15}
      size="card"
    />,
  );

  expect(container.querySelector("img")).toBeNull();
  expect((container.firstElementChild as HTMLElement).style.background).toBe("rgb(123, 63, 214)");
});

it("on a screen with no person, paints the ground it's given instead", () => {
  const { container } = render(<ProfileBanner ground="rgb(122, 31, 42)" size="screen" />);

  expect(container.querySelector("img")).toBeNull();
  expect((container.firstElementChild as HTMLElement).style.background).toBe("rgb(122, 31, 42)");
});
