import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { HomePreview } from "./home-preview.component";

it("is a picture of the room, named once and otherwise only seen", () => {
  render(<HomePreview />);
  const room = screen.getByRole("region", { name: "Xovê's room" });
  expect(room.firstElementChild).toHaveAttribute("aria-hidden", "true");
});
