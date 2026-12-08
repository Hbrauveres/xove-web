import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { HeaderPeopleButton } from "./header-people-button.component";

function setup(open: boolean, count = 7) {
  const onToggle = vi.fn();
  render(<HeaderPeopleButton count={count} open={open} onToggle={onToggle} buttonRef={createRef()} />);
  return { onToggle };
}

describe("the people button", () => {
  it("shows a people icon and the number, named for screen readers", () => {
    setup(false, 1);
    expect(screen.getByRole("button", { name: "1 person here" })).toHaveTextContent("1");
  });

  it("opens and folds the drawer, saying whether it's open", async () => {
    const { onToggle } = setup(true);
    const button = screen.getByRole("button", { name: "7 people here" });
    expect(button).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
