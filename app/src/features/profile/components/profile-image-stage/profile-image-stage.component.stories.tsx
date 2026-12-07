import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import type { ImageKind } from "@services/xove-api-service";
import { CROP_START } from "../../constants/crop.constants";
import { usePhotoView } from "../../hooks/use-photo-view.hook";
import { ProfileImageStage } from "./profile-image-stage.component";

/** A test photo (a sky over hills, drawn in the browser), placed in the photo area. */
function WithPhoto({ kind }: { kind: ImageKind }) {
  const [image, setImage] = useState<ImageBitmap | null>(null);
  useEffect(() => {
    const drawn = new OffscreenCanvas(1200, 800);
    const draw = drawn.getContext("2d");
    if (draw) {
      const sky = draw.createLinearGradient(0, 0, 0, 800);
      sky.addColorStop(0, "#2d2766");
      sky.addColorStop(1, "#f39a5b");
      draw.fillStyle = sky;
      draw.fillRect(0, 0, 1200, 800);
    }
    void createImageBitmap(drawn).then(setImage);
  }, []);
  const photo = usePhotoView(image, kind, CROP_START);
  return (
    <div style={{ width: "var(--seat-offer-width)" }}>
      <ProfileImageStage kind={kind} photo={image ? photo : null} canvas={photo.drawOn} />
    </div>
  );
}

const meta: Meta = { title: "Profile/Image stage" };

export default meta;
/** The picture: the photo past its circle, dimmed round it. */
export const Picture: StoryObj = { render: () => <WithPhoto kind="picture" /> };
/** The banner: the whole area kept. */
export const Banner: StoryObj = { render: () => <WithPhoto kind="banner" /> };
/** No photo: what shows instead. */
export const Empty: StoryObj = {
  render: () => (
    <div style={{ width: "var(--seat-offer-width)" }}>
      <ProfileImageStage kind="picture" photo={null} canvas={null} empty={<span>H</span>} />
    </div>
  ),
};
