import { RECONNECTING } from "../constants/bell.constants";

/**
 * The bell's name, said and in its tooltip: the latest, how long ago and how many are new; or that
 * the connection dropped.
 */
export function bellLabel(reconnecting: boolean, latest: { text: string; ago: string } | null, fresh: number): string {
  if (reconnecting) return RECONNECTING;
  if (!latest) return "Activity: nothing new yet";
  return `Activity: ${latest.text}, ${latest.ago}${fresh ? `, ${fresh} new` : ""}`;
}
