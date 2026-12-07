import { ProfileCropOverview } from "../profile-crop-overview";
import { ProfileCropZoom } from "../profile-crop-zoom";
import { ProfileRecentRow } from "../profile-recent-row";
import styles from "./profile-banner-image.component.module.css";
import type { ProfileBannerImageProps } from "./types/profile-banner-image.types";

/**
 * The banner editor's Image tab, under the cover (which is what's kept): the preview of the whole photo, where the
 * kept part is a bright window to drag; the zoom; the recent banners. The wheel zooms anywhere on it. Nothing is
 * saved here: the editor's Save does it.
 */
export function ProfileBannerImage({ editor, onAdd }: ProfileBannerImageProps) {
  const { photo, photoView, recent } = editor;
  return (
    <div className={styles.image} onWheel={photoView.onWheel}>
      {photo && <ProfileCropOverview image={photo.image} view={photoView.view} onPlace={photoView.place} />}
      <ProfileCropZoom zoom={photoView.view.zoom} onZoom={photoView.zoom} max={editor.zoomMax} disabled={!photo} />
      {!!recent.list?.length && (
        <ProfileRecentRow
          kind="banner"
          list={recent.list}
          shown={editor.shown}
          onAdd={onAdd}
          onPick={(image) => void editor.pick(image)}
          onForget={(code) => void editor.forget(code)}
        />
      )}
    </div>
  );
}
