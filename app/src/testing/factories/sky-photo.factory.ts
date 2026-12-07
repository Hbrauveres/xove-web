import type { RecentImage } from "@services/xove-api-service";

/** A photo drawn as an image file, for the stories: a sky over a hill, `width` × `height`. */
export function skyPhoto(top: string, bottom: string, width = 1200, height = 800): string {
  const at = (x: number, y: number) => `${width * x} ${height * y}`;
  const hill = `M${at(0, 0.7)} ${at(0.25, 0.5)} ${at(0.45, 0.68)} ${at(0.7, 0.48)} ${at(1, 0.66)}V${height}H0Z`;
  const sky = `<linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="${top}"/>`;
  const ground = `<stop offset="1" stop-color="${bottom}"/></linearGradient>`;
  const sun = `<circle cx="${width * 0.63}" cy="${height * 0.45}" r="${height * 0.11}" fill="#ffe39a"/>`;
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">`,
    `<defs>${sky}${ground}</defs><rect width="${width}" height="${height}" fill="url(#s)"/>`,
    `${sun}<path d="${hill}" fill="#15111c"/></svg>`,
  ].join("");
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** A recent image drawn as a sky, for the stories: its original and its cut are the same drawing. */
export function aSkyImage(code: string, photo: string, overrides: Partial<RecentImage> = {}): RecentImage {
  return {
    code,
    width: 1200,
    height: 800,
    crop: { x: 300, y: 100, w: 600, h: 600 },
    inUse: false,
    original: photo,
    cut: photo,
    ...overrides,
  };
}

/** For a story's `beforeEach`: the API answers `list` to every call, and the next story gets the real fetch back. */
export function answerRecent(list: RecentImage[]) {
  return () => {
    const real = window.fetch;
    window.fetch = async () => Response.json(list);
    return () => {
      window.fetch = real;
    };
  };
}
