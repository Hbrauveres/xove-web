import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileImageControl } from "./profile-image-control.component";

it("its one button opens the image's popup, which closes again", async () => {
  render(<ProfileImageControl kind="banner" set preview={<span>banner</span>} onUpload={vi.fn()} onRemove={vi.fn()} />);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Change your banner" }));
  expect(screen.getByRole("dialog", { name: "Your banner" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Close" }));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
