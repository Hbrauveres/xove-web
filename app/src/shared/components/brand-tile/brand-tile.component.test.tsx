import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { BRAND_ICONS } from "@shared/constants/brand-icons.constants";
import { BrandTile } from "./brand-tile.component";

it("draws the network's own mark, on the network's tile", () => {
  const { container } = render(<BrandTile network="DISCORD" size="sm" />);

  const tile = container.firstElementChild as HTMLElement;
  expect(tile).toHaveAttribute("data-network", "DISCORD");
  expect(tile.querySelector("path")).toHaveAttribute("d", BRAND_ICONS.DISCORD.path);
});
