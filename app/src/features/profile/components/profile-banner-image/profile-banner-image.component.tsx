import { ProfileCropZoom } from "../profile-crop-zoom";
import { ProfileRecentRow } from "../profile-recent-row";
import styles from "./profile-banner-image.component.module.css";
import type { ProfileBannerImageProps } from "./types/profile-banner-image.types";

/**
 * The banner editor's Image tab, under the banner (which is what's kept, the photo dragged and zoomed on it): the
 * zoom and the recent banners, no full-picture preview (workspace spec 0296). The wheel zooms anywhere on it. Nothing
 * is saved here: the editor's Save does it.
 */
export function ProfileBannerImage({ editor, onAdd }: ProfileBannerImageProps) {
  const { photo, photoView, recent } = editor;
  return (
    <div className={styles.image}>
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
