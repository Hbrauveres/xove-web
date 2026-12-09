import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ProfileEditorCard } from "./profile-editor-card.component";

const card = (place: "step" | "dialog", onCancel = vi.fn(), onWheel = vi.fn()) =>
  render(
    <ProfileEditorCard
      title="Your picture"
      place={place}
      top={<div>the banner</div>}
      face={<div>the face</div>}
      actions={<button type="button">Save</button>}
      onCancel={onCancel}
      onWheel={onWheel}
    >
      <p>Zoom</p>
    </ProfileEditorCard>,
  );

it("in the step, is a card named by its title, in the page: top, face, title, tools, then its row", () => {
  card("step");
  const section = screen.getByRole("region", { name: "Your picture" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(section.textContent).toBe("the bannerthe faceYour pictureZoomSave");
});

it("over the profile, opens as a window named by its title; Escape asks its holder", () => {
  const onCancel = vi.fn();
  card("dialog", onCancel);
  const dialog = screen.getByRole("dialog", { name: "Your picture" });
  expect(dialog).toContainElement(screen.getByRole("heading", { name: "Your picture" }));
  fireEvent(dialog, new Event("cancel", { cancelable: true }));
  expect(onCancel).toHaveBeenCalledOnce();
});

it("hands the wheel to its holder anywhere on it, in either place", () => {
  for (const place of ["step", "dialog"] as const) {
    const onWheel = vi.fn();
    const { unmount } = card(place, vi.fn(), onWheel);
    fireEvent.wheel(screen.getByText("Zoom"));
    expect(onWheel).toHaveBeenCalledOnce();
    unmount();
  }
});
