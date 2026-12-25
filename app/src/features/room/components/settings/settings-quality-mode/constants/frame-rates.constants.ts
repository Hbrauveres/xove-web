import { FPS, type FrameRate } from "@services/xove-api-service";

export const FRAME_RATE_OPTIONS: { value: `${FrameRate}`; label: string; title: string }[] = [
  { value: `${FPS.standard}`, label: "30 fps", title: "Smooth for most things" },
  { value: `${FPS.high}`, label: "60 fps", title: "For games and video that draw 60 frames a second" },
];
