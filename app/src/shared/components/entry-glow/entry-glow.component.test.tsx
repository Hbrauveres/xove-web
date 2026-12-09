import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { EntryGlow } from "./entry-glow.component";

it("glows the banner it holds, or the paint it's given instead", () => {
  const { container, rerender } = render(
    <EntryGlow>
      <i data-banner />
    </EntryGlow>,
  );
  const glow = container.querySelector<HTMLElement>("[data-glow]")!;
  expect(glow.querySelector("[data-banner]")).not.toBeNull();
  rerender(
    <EntryGlow paint="#123456">
      <i data-banner />
    </EntryGlow>,
  );
  expect(glow.querySelector("[data-banner]")).toBeNull();
  expect(glow.style.getPropertyValue("--glow-paint")).toBe("#123456");
});
