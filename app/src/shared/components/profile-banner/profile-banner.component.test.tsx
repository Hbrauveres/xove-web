import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { ProfileBanner } from "./profile-banner.component";

it("shows the banner's image, as decoration", () => {
  const { container } = render(<ProfileBanner banner="/api/people/K7Q4M2XP/banner?v=2" hue={15} size="card" />);

  expect(container.querySelector("img")).toHaveAttribute("src", "/api/people/K7Q4M2XP/banner?v=2");
  expect(container.querySelector("img")).toHaveAttribute("alt", "");
});

it("with none, takes the person's hue", () => {
  const { container } = render(<ProfileBanner banner={null} hue={150} size="page" />);

  expect(container.querySelector("img")).toBeNull();
  expect((container.firstElementChild as HTMLElement).style.background).toContain("150");
});
