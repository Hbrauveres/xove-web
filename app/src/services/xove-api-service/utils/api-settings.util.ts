import type { StreamSettings } from "../types/api.types";

/** The part of a stream's settings the API keeps: the frame rate stays in the browser. */
export const apiSettings = ({ quality, mode }: StreamSettings) => ({ quality, mode });
