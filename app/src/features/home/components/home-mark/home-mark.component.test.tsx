import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { HomeMark } from "./home-mark.component";

it("is read once as Xovê; its glowing copy is only seen", () => {
  const { container } = render(<HomeMark />);
  expect(screen.getAllByRole("img", { name: "Xovê" })).toHaveLength(1);
  expect(container.querySelectorAll("svg")).toHaveLength(2);
});
