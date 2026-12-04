import type { SeatStatus } from "@services/xove-api-service";
import type { SeatState } from "../../../types/room.types";

/** The same seat, place or offer: the countdown's seconds left don't make it another. */
export function sameSeat(current: SeatState, said: SeatStatus): boolean {
  if (current === null || current.status !== said.status) return false;
  if (said.status === "waiting") return "place" in current && current.place === said.place;
  if (said.status === "offered") return "until" in current && current.until === said.until;
  return true;
}
