import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it, vi } from "vitest";
import { PeopleSection } from "./people-section.component";
import type { SectionRow } from "./types/people-section.types";

/** A row for someone, folded, in Watching. */
const aRow = (id: string, name: string): SectionRow => ({
  id,
  person: { id, name, hue: 10, online: true },
  mine: false,
  live: false,
  line: "Hanging around",
  open: false,
  onToggle: vi.fn(),
  onFolded: vi.fn(),
});

it("heads its rows with its name and how many, one row each, in order", () => {
  render(
    <MemoryRouter>
      <PeopleSection label="Watching" rows={[aRow("P1", "Bia"), aRow("P2", "Caio")]} />
    </MemoryRouter>,
  );
  expect(screen.getByRole("heading", { name: /Watching/ })).toHaveTextContent("2");
  const rows = within(screen.getByRole("list", { name: "Watching" })).getAllByRole("listitem");
  expect(rows.map((r) => r.textContent)).toEqual([expect.stringContaining("Bia"), expect.stringContaining("Caio")]);
});

it("hides when nobody is in it", () => {
  const { container } = render(<PeopleSection label="On screen" rows={[]} />);
  expect(container).toBeEmptyDOMElement();
});
