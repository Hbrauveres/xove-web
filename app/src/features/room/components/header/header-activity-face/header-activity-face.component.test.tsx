import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { HeaderActivityFace } from "./header-activity-face.component";

it("is the person's face, with the event on a badge on its corner", () => {
  const { container } = render(<HeaderActivityFace face={{ name: "Ana", hue: 200, photo: null }} icon="joined" />);
  expect(container.querySelector("[data-face] [data-initial='A']")).not.toBeNull();
  expect(container.querySelector("[data-badge] svg")).not.toBeNull();
});

it("is the event's icon alone when no one did it (a reconnection)", () => {
  const { container } = render(<HeaderActivityFace face={null} icon="reconnected" />);
  expect(container.querySelector("[data-face]")).toBeNull();
  expect(container.querySelector("[data-badge]")).toBeNull();
  expect(container.querySelector("svg")).not.toBeNull();
});
