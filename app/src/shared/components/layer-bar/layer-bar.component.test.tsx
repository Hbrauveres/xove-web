import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { LayerBar } from "./layer-bar.component";

it("names the screen, and its arrow goes back", async () => {
  const onBack = vi.fn();
  render(<LayerBar headingId="h" title="Admin" onBack={onBack} />);

  expect(screen.getByRole("heading", { level: 2, name: "Admin" })).toHaveAttribute("id", "h");
  await userEvent.click(screen.getByRole("button", { name: "Back" }));

  expect(onBack).toHaveBeenCalled();
});
