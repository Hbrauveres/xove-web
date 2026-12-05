export interface ProfileCropZoomProps {
  /** 1 covers the frame. */
  zoom: number;
  /** A new zoom, kept between the frame covered and four times that by the crop. */
  onZoom: (zoom: number) => void;
}
