import type { SeatUpdate } from "@services/event-stream-service";
import type { SeatState } from "../../../types/room.types";
import { sameSeat } from "./same-seat.util";

/**
 * Where I stand once the API says it (a snapshot, or `seat.updated`), and whether to ask for a seat
 * again: a seat or a place is taken as it is; "none" (it restarted, or let my place go) asks again,
 * unless I left the queue myself.
 */
export function seatSaid(current: SeatState, said: SeatUpdate | null): { seat: SeatState; enterAgain: boolean } {
  if (said !== null && said.status !== "out") {
    return { seat: sameSeat(current, said) ? current : said, enterAgain: false };
  }
  return { seat: current, enterAgain: current?.status !== "left" };
}
