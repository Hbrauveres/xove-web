// The size every case runs at: one desktop, 1920 × 1080, with its pixel density (a page lays out in
// CSS pixels; the density decides how sharp it is). 1280 × 720 is checked by hand on staging, and no
// phone runs the cases: phones get only a static notice, proven by its unit tests. Any other size (a
// monitor on its side, 1080 × 1920) is checked by hand, with device-check, when a change needs it.

export interface Size {
  name: string;
  width: number;
  height: number;
  scale: number;
}

export const SIZES: readonly Size[] = [{ name: "desktop-1080", width: 1920, height: 1080, scale: 1 }];
