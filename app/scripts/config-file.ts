// What /config.json says in dev, as the container's Caddy fills in config/config.json (Caddyfile), from
// the same variables (docs/getting-started.md).

/** A version: three whole numbers, such as 1.4.0. The same words as in config/config.json. */
export const VERSION = /^(0|[1-9][0-9]*)([.](0|[1-9][0-9]*)){2}$/;

/** The file's text. The oldest desktop version allowed is empty unless it's a version: a mistake locks nobody out. */
export function configFile(env: Record<string, string | undefined>): string {
  const text = (name: string) => JSON.stringify(env[name] ?? "");
  const oldest = VERSION.exec(env.XOVE_DESKTOP_MIN_VERSION ?? "")?.[0] ?? "";
  return `{"streamPlaces": ${env.XOVE_STREAM_PLACES ?? "null"}, "screenQualities": ${text("XOVE_SCREEN_QUALITIES")}, "cameraQualities": ${text("XOVE_CAMERA_QUALITIES")}, "desktopMinVersion": ${JSON.stringify(oldest)}}`;
}
