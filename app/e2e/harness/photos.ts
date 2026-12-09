/**
 * The room's people who have photos (discovery of #319: Marina and Rafa; Ana and Bruno keep their
 * initials): small drawn portraits, the same on every run, as the API would give their addresses.
 */
const portrait = (sky: string, skin: string, shirt: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${sky}"/>` +
      `<circle cx="32" cy="26" r="12" fill="${skin}"/><ellipse cx="32" cy="62" rx="22" ry="17" fill="${shirt}"/></svg>`,
  )}`;

export const PHOTOS: Record<string, string> = {
  P0000002: portrait("#3d6fa8", "#f2c79a", "#2c1a2e"),
  P0000003: portrait("#4f7a2a", "#c98d62", "#1a1230"),
};
