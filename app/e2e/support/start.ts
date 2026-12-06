// Starting a stream as a person does: my own button on the stage when it's there (I'm already live),
// otherwise Go live's menu (nobody live, or watching someone).
import type { Page } from "@playwright/test";
import { pressResting } from "./pointer.ts";
import { stageOf } from "./stage.ts";

const WORDS = { screen: "Share your screen", camera: "Turn on your camera" } as const;

/** Starts my screen or my camera from the stage. */
export async function startMine(page: Page, kind: keyof typeof WORDS): Promise<void> {
  const name = WORDS[kind];
  // The pointer rests on the button first, as a person's does: the stage's controls never fade from
  // under it (faded, a press would go through to the picture, however long the machine took).
  const own = stageOf(page).getByRole("button", { name, exact: true });
  if (await own.count()) return pressResting(page, own.first());
  await pressResting(page, stageOf(page).getByRole("button", { name: "Go live" }));
  await page.getByRole("menuitem", { name }).click();
}
