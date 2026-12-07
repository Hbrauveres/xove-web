import type { RecentImage } from "@services/xove-api-service";

/** One of my originals: a 1200 × 800 photo, its centre square kept, not in use, unless a test says otherwise. */
export function aRecentImage(overrides: Partial<RecentImage> = {}): RecentImage {
  const code = overrides.code ?? "K7Q4M2XP";
  return {
    code,
    width: 1200,
    height: 800,
    crop: { x: 200, y: 0, w: 800, h: 800 },
    inUse: false,
    original: `/api/me/picture/originals/${code}`,
    cut: `/api/me/picture/originals/${code}/cut?v=1`,
    ...overrides,
  };
}
