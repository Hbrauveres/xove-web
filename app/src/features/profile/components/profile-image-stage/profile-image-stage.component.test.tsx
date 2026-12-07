import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it, vi } from "vitest";
import { EDITOR_COPY } from "../../constants/image-editor.constants";
import { ProfileImageStage } from "./profile-image-stage.component";

const aPhoto = (moved = false) => ({
  moved,
  onPointerDown: vi.fn(),
  onPointerMove: vi.fn(),
  onPointerUp: vi.fn(),
  onKeyDown: vi.fn(),
});

it("shows the photo to drag, the picture's kept circle, and the hint until it's moved", () => {
  const { rerender, container } = render(<ProfileImageStage canvas={createRef()} kind="picture" photo={aPhoto()} />);

  expect(screen.getByLabelText("Your picture: drag to move")).toHaveAttribute("tabindex", "0");
  expect(container.querySelector("[data-kept]")).not.toBeNull();
  expect(screen.getByText(EDITOR_COPY.hint)).toBeInTheDocument();
  rerender(<ProfileImageStage canvas={createRef()} kind="picture" photo={aPhoto(true)} />);
  expect(screen.queryByText(EDITOR_COPY.hint)).toBeNull();
});

it("keeps the whole banner: no circle", () => {
  const { container } = render(<ProfileImageStage canvas={createRef()} kind="banner" photo={aPhoto()} />);

  expect(container.querySelector("[data-kept]")).toBeNull();
});

it("shows what's there instead with no photo, and nothing to drag", () => {
  render(<ProfileImageStage canvas={createRef()} kind="picture" photo={null} empty={<p>H</p>} />);

  expect(screen.getByText("H")).toBeInTheDocument();
  expect(screen.queryByLabelText("Your picture: drag to move")).toBeNull();
});
