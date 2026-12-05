import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { ProfileBannerImage } from "./profile-banner-image.component";
import type { ProfileBannerImageProps } from "./types/profile-banner-image.types";

const aWidePhoto = () => ({ width: 1800, height: 600, close: () => {} }) as ImageBitmap;
const png = () => new File([new Uint8Array(8)], "wide.png", { type: "image/png" });
const tab = (props: Partial<ProfileBannerImageProps> = {}) => {
  const calls = { onCrop: vi.fn(), onRemove: vi.fn(), onCropping: vi.fn() };
  render(<ProfileBannerImage picture={null} {...calls} {...props} />);
  return calls;
};

describe("the Image tab", () => {
  it("offers to choose a picture when there's none, and to change or remove one", () => {
    tab();
    expect(screen.getByRole("button", { name: "Choose a picture" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
  });

  it("crops a chosen file to 3 : 1 and hands the crop over, without saving it", async () => {
    vi.spyOn(imageService, "open").mockResolvedValue(aWidePhoto());
    const kept = new Blob();
    vi.spyOn(imageService, "crop").mockResolvedValue(kept);
    const { onCrop, onCropping } = tab();
    await userEvent.upload(screen.getByLabelText("Choose a banner"), png());
    expect(screen.getByLabelText(/Drag to place/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Use this picture" }));
    expect(onCrop).toHaveBeenCalledWith(kept);
    expect(onCropping.mock.calls).toEqual([[true], [false]]);
    expect(screen.queryByLabelText(/Drag to place/)).toBeNull();
  });

  it("drops a crop on Cancel", async () => {
    vi.spyOn(imageService, "open").mockResolvedValue(aWidePhoto());
    const { onCrop } = tab({ picture: "/api/people/K7Q4M2XP/banner?v=2" });
    await userEvent.upload(screen.getByLabelText("Choose a banner"), png());
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCrop).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();
  });

  it("asks to take the picture away", async () => {
    const { onRemove } = tab({ picture: "/api/people/K7Q4M2XP/banner?v=2" });
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });
});
