import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { LayerBar } from "./layer-bar.component";

const aScroller = () => ({ current: document.createElement("div") });

it("names the screen, and its round arrow goes back; no Esc written", async () => {
  const onBack = vi.fn();
  const { container } = render(<LayerBar headingId="h" title="Admin" scroller={aScroller()} onBack={onBack} />);

  expect(screen.getByRole("heading", { level: 2, name: "Admin" })).toHaveAttribute("id", "h");
  expect(container).not.toHaveTextContent("Esc");
  await userEvent.click(screen.getByRole("button", { name: "Back" }));

  expect(onBack).toHaveBeenCalled();
});

it("shows the bar's title with the name ready to cross over, while screen readers hear the name", () => {
  const { container } = render(
    <LayerBar headingId="h" title="Marina" barTitle="User profile" scroller={aScroller()} onBack={() => {}} />,
  );

  expect(screen.getByRole("heading", { level: 2, name: "Marina" })).toBeInTheDocument();
  const shown = [...container.querySelectorAll("h2 [aria-hidden]")].map((line) => line.textContent);
  expect(shown).toEqual(["User profile", "Marina"]);
});

it("has nothing to cross over to when the bar's title is the screen's", () => {
  const { container } = render(<LayerBar headingId="h" title="Admin" scroller={aScroller()} onBack={() => {}} />);

  expect(container.querySelectorAll("h2 [aria-hidden]")).toHaveLength(1);
});
