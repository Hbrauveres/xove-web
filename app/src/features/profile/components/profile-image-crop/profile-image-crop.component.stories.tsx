import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import type { ImageKind } from "@services/xove-api-service";
import { ProfileImageCrop } from "./profile-image-crop.component";

/** The crop on a test picture: a gradient with a circle, drawn in the browser. */
function WithPicture({ kind }: { kind: ImageKind }) {
  const [image, setImage] = useState<ImageBitmap | null>(null);
  useEffect(() => {
    const canvas = new OffscreenCanvas(1200, 800);
    const draw = canvas.getContext("2d");
    if (draw) {
      const fill = draw.createLinearGradient(0, 0, 1200, 800);
      fill.addColorStop(0, "#0f3b3a");
      fill.addColorStop(1, "#c6e27a");
      draw.fillStyle = fill;
      draw.fillRect(0, 0, 1200, 800);
      draw.fillStyle = "#ef4b4b";
      draw.beginPath();
      draw.arc(600, 400, 200, 0, Math.PI * 2);
      draw.fill();
    }
    void createImageBitmap(canvas).then(setImage);
  }, []);
  return image && <ProfileImageCrop kind={kind} image={image} onCancel={() => {}} onSave={() => {}} busy={false} />;
}

const meta: Meta = { title: "Profile/Image crop" };

export default meta;
type Story = StoryObj;

/** The picture: a circle. */
export const Picture: Story = { render: () => <WithPicture kind="picture" /> };
/** The banner: 3 : 1. */
export const Banner: Story = { render: () => <WithPicture kind="banner" /> };
