import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileImageLook } from "./profile-image-look.component";

it("offers Choose, and Remove only when one was chosen", async () => {
  const onChoose = vi.fn();
  const { rerender } = render(
    <ProfileImageLook
      kind="picture"
      preview={<span>H</span>}
      set={false}
      asking={false}
      onChoose={onChoose}
      onAsk={vi.fn()}
    />,
  );
  expect(screen.queryByRole("button", { name: "Remove picture" })).not.toBeInTheDocument();
  const png = new File([new Uint8Array(8)], "me.png", { type: "image/png" });
  await userEvent.upload(screen.getByLabelText("Choose a picture"), png);
  expect(onChoose).toHaveBeenCalledWith(png);

  rerender(
    <ProfileImageLook kind="picture" preview={<span>H</span>} set asking={false} onChoose={onChoose} onAsk={vi.fn()} />,
  );
  expect(screen.getByRole("button", { name: "Remove picture" })).toBeInTheDocument();
});

it("while asking, says the question instead of the acts", () => {
  render(<ProfileImageLook kind="banner" preview={<span>B</span>} set asking onChoose={vi.fn()} onAsk={vi.fn()} />);
  expect(screen.getByText("Remove your banner?")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Choose a new banner" })).not.toBeInTheDocument();
});
