import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { GoogleMark } from "./google-mark.component";

it("is only seen beside a button's words, which say Google", () => {
  const { container } = render(<GoogleMark size={18} />);
  expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
});

it("says Google when it stands for it alone", () => {
  render(<GoogleMark size={14} label="Google" />);
  expect(screen.getByRole("img", { name: "Google" })).toBeInTheDocument();
});
