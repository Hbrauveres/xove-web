import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ProfileMessage } from "./profile-message.component";

it("says it plainly, as the screen's heading when it's all there is", () => {
  const { rerender } = render(<ProfileMessage text="Loading…" />);
  expect(screen.getByText("Loading…")).toBeInTheDocument();

  rerender(<ProfileMessage text="No one has this code" heading />);
  expect(screen.getByRole("heading", { level: 1, name: "No one has this code" })).toBeInTheDocument();
});
