import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { ProfileBanner } from "./profile-banner.component";

const paintOf = (container: HTMLElement) =>
  (container.firstElementChild as HTMLElement).style.getPropertyValue("--banner-paint");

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

  expect(container.querySelector("img")).toBeNull();
  expect(paintOf(container)).toMatch(/^center \/ 100% 100% no-repeat url\("data:image\/bmp;base64,/);
  expect(paintOf(container)).not.toBe(paintOf(other.container));
});

it("shows the saved colours instead of a kept picture when they're what shows", () => {
  const colours = { type: "spots" as const, colours: [{ colour: "#7b3fd6", strength: 100, x: 20, y: 30 }] };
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
  expect(paintOf(container)).toBe("#7b3fd6");
});

it("on a screen with no person, paints the ground it's given instead", () => {
  const { container } = render(<ProfileBanner ground="rgb(122, 31, 42)" size="screen" />);

  expect(container.querySelector("img")).toBeNull();
  expect(paintOf(container)).toBe("rgb(122, 31, 42)");
});

it("darkens the fade under the name over light colours, as much as they're light", () => {
  const white = { type: "spots" as const, colours: [{ colour: "#ffffff", strength: 70, x: 20, y: 30 }] };
  const dark = { type: "spots" as const, colours: [{ colour: "#3a1a6a", strength: 70, x: 20, y: 30 }] };
  const light = (colours: typeof white) =>
    (
      render(<ProfileBanner banner={null} colours={colours} shows="colours" code="K7Q4M2XP" hue={15} size="card" />)
        .container.firstElementChild as HTMLElement
    ).style.getPropertyValue("--banner-light");
  expect(light(white)).toBe("1");
  expect(light(dark)).toBe("0");
});
