import { vi } from "vitest";
import { appConfig } from "@services/app-config-service";

/** The app's settings as its server would hand them over, read before the test goes on. */
export async function readsAppConfig(file: object) {
  const answer = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(JSON.stringify(file)));
  await appConfig.load();
  answer.mockRestore();
}

/** A screen at three qualities and a camera at two, for what only shows with a choice. */
export const THREE_AND_TWO = { screenQualities: "1080p:8,720p:4,480p:2", cameraQualities: "720p:4,480p:2" };
