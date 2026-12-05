import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileCropZoom } from "./profile-crop-zoom.component";

it("zooms out and in a step with the magnifiers, or anywhere with the slider, and says how far", async () => {
  const onZoom = vi.fn();
  render(<ProfileCropZoom zoom={1.4} onZoom={onZoom} />);
  expect(screen.getByText("140%")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Zoom out" }));
  expect(onZoom).toHaveBeenLastCalledWith(expect.closeTo(1.2));
  await userEvent.click(screen.getByRole("button", { name: "Zoom in" }));
  expect(onZoom).toHaveBeenLastCalledWith(expect.closeTo(1.6));
  fireEvent.change(screen.getByRole("slider", { name: "Zoom" }), { target: { value: "3" } });
  expect(onZoom).toHaveBeenLastCalledWith(3);
});
