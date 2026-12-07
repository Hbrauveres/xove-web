import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { ProfileCropOverview } from "./profile-crop-overview.component";

const square = { width: 1000, height: 1000, close: () => {} } as ImageBitmap;

it("outlines the part the cover keeps, where it sits on the whole image", () => {
  const { container } = render(
    <ProfileCropOverview image={square} view={{ zoom: 1, x: 0, y: 0 }} onPlace={() => {}} />,
  );
  const kept = container.querySelector<HTMLElement>("[data-kept]");
  expect(parseFloat(kept?.style.top ?? "")).toBeCloseTo(33.33);
  expect(parseFloat(kept?.style.height ?? "")).toBeCloseTo(33.33);
});
