import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { HeaderFrame } from "./header-frame.component";

it("holds the logo, the search open in the middle, then the buttons it's given", () => {
  render(
    <MemoryRouter>
      <HeaderFrame>
        <button type="button">Bell</button>
      </HeaderFrame>
    </MemoryRouter>,
  );
  const bar = screen.getByRole("banner");

  const order = [...bar.querySelectorAll("[aria-label='Xovê'], input, button")].map(
    (el) => el.getAttribute("aria-label") ?? el.textContent,
  );
  expect(order).toEqual(["Xovê", "Find someone by name or code", "Bell"]);
  expect(within(bar).getByRole("searchbox")).toBeVisible();
});
