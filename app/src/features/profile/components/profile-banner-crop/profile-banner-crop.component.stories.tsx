import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { useCropView } from "../../hooks/use-crop-view.hook";
import { BANNER_CROP_SIZE } from "./constants/profile-banner-crop.constants";
import { ProfileBannerCrop } from "./profile-banner-crop.component";

/** The cover's crop on a test picture (a sky, drawn in the browser), in a 3 : 1 cover. */
function OnCover() {
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const crop = useCropView(canvas, image, BANNER_CROP_SIZE);
  useEffect(() => {
    const draw = new OffscreenCanvas(1800, 1000);
    const pen = draw.getContext("2d");
    if (pen) {
      const sky = pen.createLinearGradient(0, 0, 0, 1000);
      sky.addColorStop(0, "#2d2766");
      sky.addColorStop(1, "#f39a5b");
      pen.fillStyle = sky;
      pen.fillRect(0, 0, 1800, 1000);
    }
    void createImageBitmap(draw).then(setImage);
  }, []);
  return (
    <div style={{ position: "relative", width: 360, aspectRatio: 3 }}>
      <ProfileBannerCrop canvas={canvas} crop={crop} />
    </div>
  );
}

const meta: Meta = { title: "Profile/Banner crop" };

export default meta;
export const Cover: StoryObj = { render: () => <OnCover /> };
