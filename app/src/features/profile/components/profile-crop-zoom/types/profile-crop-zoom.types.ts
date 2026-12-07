export interface ProfileCropZoomProps {
  /** 1 covers the frame. */
  zoom: number;
  /** A new zoom, kept between the frame covered and four times that by the crop. */
  onZoom: (zoom: number) => void;
  /** The most it zooms for this photo (a small one stops sooner); four times, unless said. */
  max?: number | undefined;
  /** No photo yet: shown, but not used. */
  disabled?: boolean | undefined;
}
