import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { PanelSection } from "@shared/components/panel-section";
import { Panel } from "./panel.component";

it("holds what it's given, as a region when asked, passing its own props on", () => {
  render(
    <Panel as="section" aria-label="The room is full" data-open>
      Number 2 in line
    </Panel>,
  );
  const panel = screen.getByRole("region", { name: "The room is full" });
  expect(panel).toHaveTextContent("Number 2 in line");
  expect(panel).toHaveAttribute("data-open");
});

it("holds its sections", () => {
  render(
    <Panel>
      <PanelSection>Activity</PanelSection>
      <PanelSection>Rafa joined</PanelSection>
    </Panel>,
  );
  expect(screen.getByText("Activity")).toBeInTheDocument();
  expect(screen.getByText("Rafa joined")).toBeInTheDocument();
});

it("can be a status that speaks its changes", () => {
  render(<Panel as="output">You're next in line.</Panel>);
  expect(screen.getByRole("status")).toHaveTextContent("You're next in line.");
});

it("can be a dialog beside the page, open, named by its holder", () => {
  render(
    <Panel as="dialog" aria-label="Settings">
      Screen
    </Panel>,
  );
  expect(screen.getByRole("dialog", { name: "Settings" })).toHaveAttribute("open");
});

it("can be a column beside the page's main content, named by its holder", () => {
  render(
    <Panel as="aside" aria-label="People in this room">
      Who's here
    </Panel>,
  );
  expect(screen.getByRole("complementary", { name: "People in this room" })).toHaveTextContent("Who's here");
});
