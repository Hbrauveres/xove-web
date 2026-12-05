import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProfileBannerImage } from "./profile-banner-image.component";
import type { ProfileBannerImageProps } from "./types/profile-banner-image.types";

const aWidePhoto = () => ({ width: 1800, height: 600, close: () => {} }) as ImageBitmap;
const png = () => new File([new Uint8Array(8)], "wide.png", { type: "image/png" });
const tab = (props: Partial<ProfileBannerImageProps> = {}) => {
  const calls = { onChoose: vi.fn(), onRemove: vi.fn() };
  render(<ProfileBannerImage picture={null} crop={null} {...calls} {...props} />);
  return calls;
};

describe("the Image tab", () => {
  it("offers to choose an image when there's none, and hands the file over", async () => {
    const { onChoose } = tab();
    expect(screen.getByRole("button", { name: "Choose an image" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
    const file = png();
    await userEvent.upload(screen.getByLabelText("Choose a banner"), file);
    expect(onChoose).toHaveBeenCalledWith(file);
  });

  it("while an image is placed on the cover, offers another, shows what's kept, and zooms", async () => {
    const onZoom = vi.fn();
    tab({ crop: { image: aWidePhoto(), view: { zoom: 1.4, x: 0, y: 0 }, onZoom } });
    expect(screen.getByRole("button", { name: "Select image" })).toBeInTheDocument();
    expect(screen.getByText("140%")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(onZoom).toHaveBeenCalledWith(expect.closeTo(1.6));
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
  });

  it("offers to change or remove a kept image", async () => {
    const { onRemove } = tab({ picture: "/api/people/K7Q4M2XP/banner?v=2" });
    expect(screen.getByRole("button", { name: "Change image" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });
});
