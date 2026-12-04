import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { NameButton } from "./name-button.component";

it("shows the name, says what it opens, and opens it", async () => {
  const onOpen = vi.fn();
  render(<NameButton name="Marina" label="Open Marina's profile" onOpen={onOpen} />);

  const button = screen.getByRole("button", { name: "Open Marina's profile" });
  expect(button).toHaveTextContent("Marina");
  await userEvent.click(button);

  expect(onOpen).toHaveBeenCalled();
});
