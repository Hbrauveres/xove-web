import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import type { CropHandle } from "../../types/crop-handle.types";
import { ProfileBannerImage } from "./profile-banner-image.component";
import type { ProfileBannerImageProps } from "./types/profile-banner-image.types";

const aWidePhoto = () => ({ width: 1800, height: 600, close: () => {} }) as ImageBitmap;
const png = () => new File([new Uint8Array(8)], "wide.png", { type: "image/png" });
const tab = (props: Partial<ProfileBannerImageProps> = {}) => {
  const calls = { onChoose: vi.fn(), onRemove: vi.fn() };
  render(<ProfileBannerImage picture={null} image={null} cropper={createRef<CropHandle>()} {...calls} {...props} />);
  return calls;
};

describe("the Image tab", () => {
  it("offers to choose a picture when there's none, and hands the file over", async () => {
    const { onChoose } = tab();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
    const file = png();
    await userEvent.upload(screen.getByLabelText("Choose a banner"), file);
    expect(onChoose).toHaveBeenCalledWith(file);
  });

  it("crops a chosen picture, with a way to choose another and no Cancel of its own", () => {
    tab({ image: aWidePhoto() });
    expect(screen.getByLabelText(/Drag to place/)).toBeInTheDocument();
    const select = screen.getByRole("button", { name: "Select image" });
    expect(select.compareDocumentPosition(screen.getByLabelText(/Drag to place/))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
  });

  it("offers to change or remove a kept picture", async () => {
    const { onRemove } = tab({ picture: "/api/people/K7Q4M2XP/banner?v=2" });
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });
});
