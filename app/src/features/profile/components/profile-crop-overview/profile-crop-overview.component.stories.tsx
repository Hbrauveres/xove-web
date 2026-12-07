import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { ProfileCropOverview } from "./profile-crop-overview.component";

/** The overview of a test picture (a sky, drawn in the browser), zoomed in a little. */
function WithPicture() {
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [view, setView] = useState({ zoom: 1.4, x: 0, y: 0 });
  useEffect(() => {
    const canvas = new OffscreenCanvas(1200, 800);
    const draw = canvas.getContext("2d");
    if (draw) {
      const sky = draw.createLinearGradient(0, 0, 0, 800);
      sky.addColorStop(0, "#2d2766");
      sky.addColorStop(1, "#f39a5b");
      draw.fillStyle = sky;
      draw.fillRect(0, 0, 1200, 800);
    }
    void createImageBitmap(canvas).then(setImage);
  }, []);
  return (
    <div style={{ width: 320 }}>{image && <ProfileCropOverview image={image} view={view} onPlace={setView} />}</div>
  );
}

const meta: Meta = { title: "Profile/Crop overview" };

export default meta;
export const Zoomed: StoryObj = { render: () => <WithPicture /> };
