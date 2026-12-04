// What the room's cases share, beyond support/: the page's three parts, and the seat the API
// says (the queue, an offer, the API unreachable), played through the harness's fake API and its events.
import type { Page } from "@playwright/test";
import { FIXED_TIME } from "../support/open.ts";
import { stageOf } from "../support/stage.ts";

/** Long enough for an event to reach the page and show, with room for a slow machine. */
export const AFTER_EVENT = { timeout: 2000 };

/** Long enough for the page's next try at a seat, after a failed one (the app's SEAT_RETRY_MS, 2 s). */
export const AFTER_RETRY = { timeout: 4000 };

/** The room's parts: the header, the middle with the stage, and the footer. */
export function roomOf(page: Page) {
  return {
    header: page.getByRole("banner"),
    middle: page.getByRole("main"),
    stage: stageOf(page),
    footer: page.getByRole("contentinfo"),
  };
}

/** What the API answers when the page asks for a seat. */
export type Seat =
  | { status: "in" }
  | { status: "waiting"; place: number }
  | { status: "offered"; until: string; seconds: number }
  /** The API can't be reached: the request fails. */
  | "down";

/** A seat offered for 60 seconds from the tests' fixed moment. */
export const OFFER: Seat = {
  status: "offered",
  until: new Date(FIXED_TIME.getTime() + 60_000).toISOString(),
  seconds: 60,
};

/**
 * The API says where I stand now: the harness's fake API takes `seat` and tells the page, as its
 * `seat.updated` event would ("Enter room" on an offer then takes the seat). "down" plays an API that
 * forgot my place and is out of reach: the page asks for a seat again and fails, until a seat is answered.
 * `tell: false` only sets what the next request for a seat gets (after leaving the queue, nothing is told).
 */
export async function answerSeat(page: Page, seat: Seat, { tell = true } = {}): Promise<void> {
  await page.evaluate(
    ({ seat, tell }) => {
      type FakeServer = { seat: unknown; unreachable: Set<string>; send: (type: string, data: unknown) => void };
      const server = (window as unknown as { __server: FakeServer }).__server;
      const enter = "POST /api/room/enter";
      if (seat === "down") {
        server.unreachable.add(enter);
        server.send("seat.updated", { status: "out" });
        return;
      }
      server.unreachable.delete(enter);
      server.seat = seat;
      if (tell) server.send("seat.updated", seat);
    },
    { seat, tell },
  );
}

/** The time on the page's clock moved on by `ms` from the tests' fixed moment. */
export const clockAt = (page: Page, ms: number) => page.clock.setFixedTime(new Date(FIXED_TIME.getTime() + ms));
