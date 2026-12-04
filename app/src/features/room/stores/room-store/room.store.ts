import type { Subscription } from "rxjs";
import { eventStream, type SeatUpdate, type XoveEvent } from "@services/event-stream-service";
import {
  ApiError,
  api,
  DEFAULT_ERROR_MESSAGE,
  type PersonCode,
  type SharingConnection,
  type StreamKind,
  type StreamSettings,
  type StreamsState,
  type WatchingTarget,
} from "@services/xove-api-service";
import { LiveKitAdapter, CANT_CONNECT } from "@services/livekit-service";
import { appConfig } from "@services/app-config-service";
import { SEAT_FAILED, SEAT_RETRY_MS } from "../../constants/room.constants";
import { initialRoom, withMe, withSeat, withStreams, withStreamsCall, withVideo } from "./room.model";
import type { CallOutcome, RoomModel, RoomSnapshot, SeatState } from "../../types/room.types";
import { endedNow, sentVideos, withoutEnded } from "./utils/ended-streams.util";
import { roomAfter } from "./utils/room-events.util";
import { seatSaid } from "./utils/seat-said.util";

/**
 * The room's one place for news and actions. It asks for a seat once, then follows the tab's event
 * stream: a snapshot replaces what it knows, each event changes it; nothing is asked on a timer. The
 * video room is joined here once I have a seat. An answer that was already on its way when a newer
 * action happened is dropped.
 */
export class RoomStore {
  readonly video: LiveKitAdapter;
  /** My name: my account's, then as the room says it (a rename reaches it as an event). */
  private name: string;
  private model = initialRoom(appConfig.read().streamPlaces);
  private snapshot: RoomSnapshot;
  private readonly listeners = new Set<() => void>();
  private seatAsking: Promise<void> | null = null;
  private seatRetry: number | undefined;
  private events: Subscription | null = null;
  /** My code, as the snapshot says, to tell my own streams from others'. */
  private myCode: PersonCode = "";
  private seatGeneration = 0;
  // What the video room showed others sending, and the streams it saw end before the API knows.
  private sent = new Set<string>();
  private ended = new Set<string>();
  /** The room as the API last described it, events applied. */
  private room: StreamsState | null = null;
  private inRoom = false;
  /** Closed with its page: an answer still on its way changes nothing and starts nothing. */
  private closed = false;
  private stopVideo: (() => void) | null = null;

  constructor(myName: string, video = new LiveKitAdapter()) {
    this.name = myName;
    this.video = video;
    this.snapshot = { model: this.model, video: video.getState() };
  }

  get myName() {
    return this.name;
  }

  getState = () => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  /** Asks for a seat, and follows the event stream and the video room. */
  open = () => {
    this.closed = false;
    this.stopVideo = this.video.subscribe(() => this.onVideo());
    this.events = eventStream.events$.subscribe((event) => this.onEvent(event));
    eventStream.connect();
    void this.askSeat();
  };

  /** Stops following, and leaves the video room. The stream stays open for the rest of the app. */
  close = () => {
    this.closed = true;
    this.events?.unsubscribe();
    this.events = null;
    window.clearTimeout(this.seatRetry);
    this.stopVideo?.();
    this.stopVideo = null;
    this.inRoom = false;
    this.video.disconnect();
  };

  /** "Enter room" on the seat offer. */
  accept = async () => {
    this.seatGeneration += 1;
    try {
      this.setSeat(await api.room.accept());
    } catch (e) {
      this.setSeat(this.model.seat, e instanceof ApiError ? e.message : DEFAULT_ERROR_MESSAGE);
      void this.askSeat();
    }
  };

  /** "Cancel" on the offer: leaves the queue, after a seat request on its way, so it can't put me back. */
  cancel = async () => {
    this.seatGeneration += 1;
    this.setSeat({ status: "left" });
    await this.seatAsking;
    await api.room.cancel().catch(() => undefined);
  };

  /** Joins the queue again after leaving it. */
  rejoin = () => {
    this.setSeat(null);
    void this.askSeat();
  };

  /** Starts one of my streams at the API, with where it comes from. */
  startStream = (kind: StreamKind, connection: SharingConnection, settings: StreamSettings) =>
    this.call(() => api.streams.start(kind, connection, settings));

  /** A quality or mode changed: the stream stays as it is meanwhile, so nothing reads as busy. */
  changeStreamSettings = async (kind: StreamKind, settings: StreamSettings) =>
    (await this.call(() => api.streams.settings(kind, settings), { busy: false })) === "ok";

  stopStream = async (kind: StreamKind) => (await this.call(() => api.streams.stop(kind))) === "ok";

  /** Tells the API what's on my stage: someone's stream, or nothing. */
  reportWatching = (target: WatchingTarget) => api.streams.watching(target);

  /** Changes the room's model with one of its functions. */
  change = (next: (model: RoomModel) => RoomModel) => this.setModel(next(this.model));

  private setModel(model: RoomModel) {
    if (this.closed || model === this.model) return;
    this.model = model;
    this.publish();
  }

  private publish() {
    const video = this.video.getState();
    if (this.snapshot.model === this.model && this.snapshot.video === video) return;
    this.snapshot = { model: this.model, video };
    this.listeners.forEach((listener) => listener());
  }

  private onVideo() {
    const video = this.video.getState();
    const sent = sentVideos(video.remote);
    // A stream whose video stops arriving while connected has ended: it leaves the stage now, not
    // at the API's next answer (a dropped connection isn't a stop).
    const ended = video.connection === "connected" ? endedNow(this.ended, this.sent, sent) : this.ended;
    this.sent = sent;
    this.model = withVideo(this.model, video.others, video.connection, Date.now());
    if (ended.size > this.ended.size && this.room) {
      this.ended = ended;
      this.onStreams(this.room, false);
      return;
    }
    this.ended = ended;
    this.publish();
  }

  private setSeat(seat: SeatState, error: string | null = null) {
    this.setModel(withSeat(this.model, seat, error));
    this.afterSeat();
  }

  /** In the room once seated; out of the video room when back in the queue. */
  private afterSeat() {
    if (this.closed) return;
    if (this.model.seat?.status === "in") this.enterRoom();
    else if (this.inRoom) this.leaveRoom();
  }

  private onEvent(event: XoveEvent) {
    if (this.closed) return;
    if (event.type === "snapshot") {
      this.myCode = event.data.me.code;
      this.room = event.data.room;
      if (this.room && this.inRoom) this.onStreams(this.room, true);
      this.onSeatSaid(event.data.seat);
    } else if (event.type === "seat.updated") {
      this.onSeatSaid(event.data);
    } else if (this.room) {
      const room = roomAfter(this.room, event, this.myCode);
      if (room !== this.room && this.inRoom) this.onStreams(room, false);
      this.room = room;
    }
  }

  /** The API says where I stand: taken as it is, or asked again when it has nothing for me. */
  private onSeatSaid(said: SeatUpdate | null) {
    if (this.seatAsking) return;
    const { seat, enterAgain } = seatSaid(this.model.seat, said);
    if (enterAgain) void this.askSeat(this.video.participantSid());
    else this.setSeat(seat);
  }

  /** Asks for my seat; with my video connection when I'm already in, which confirms it. */
  private async askSeat(participantSid?: string) {
    if (this.seatAsking) return;
    const askedIn = this.seatGeneration;
    this.seatAsking = (async () => {
      try {
        const answer = await api.room.enter(participantSid);
        window.clearTimeout(this.seatRetry);
        // Seated again: what the room knew about me is true again, until its next snapshot says it.
        if (answer.status === "in" && this.room) this.room = { ...this.room, seated: true };
        if (askedIn === this.seatGeneration) this.setSeat(answer);
        else this.setSeat(this.model.seat);
      } catch (e) {
        this.setSeat(this.model.seat, e instanceof ApiError ? e.message : SEAT_FAILED);
        // Couldn't reach it: one more try in a moment (a retry, not a poll: it stops once answered).
        window.clearTimeout(this.seatRetry);
        this.seatRetry = window.setTimeout(() => void this.askSeat(this.video.participantSid()), SEAT_RETRY_MS);
      }
    })();
    await this.seatAsking;
    this.seatAsking = null;
  }

  private enterRoom() {
    if (this.inRoom) return;
    this.inRoom = true;
    if (this.room) this.onStreams(this.room, true);
    void this.joinVideo();
  }

  /** Back to the queue: the room starts afresh when I'm in again, as a new page would. */
  private leaveRoom() {
    this.inRoom = false;
    this.setModel({ ...initialRoom(this.model.placesSetting), seat: this.model.seat, seatError: this.model.seatError });
    this.video.disconnect();
  }

  /** The video access names me; then the video room is joined with it. */
  private async joinVideo() {
    try {
      const access = await api.liveKitToken();
      if (!this.inRoom || this.closed) return;
      this.setModel(withMe(this.model, access.identity, this.myName));
      await this.video.connect(access.url, access.token);
    } catch (e) {
      if (this.inRoom) this.video.fail(e instanceof ApiError ? e.message : CANT_CONNECT);
    }
  }

  /**
   * The room as the API describes it; `whole` for a snapshot, after which my streams are checked
   * against it. When it doesn't count me seated (it restarted), I enter again with my video connection.
   */
  private onStreams(answer: StreamsState, whole: boolean) {
    this.room = answer;
    const kept = withoutEnded(answer, this.ended);
    this.ended = kept.ended;
    const next = withStreams(this.model, kept.answer, Date.now(), whole);
    // My name as the room has it (renamed, it changes here), else my account's.
    this.name = answer.here?.find((h) => h.mine)?.name ?? answer.streams.find((s) => s.mine)?.name ?? this.name;
    this.setModel(next.me ? withMe(next, next.me, this.name) : next);
    if (answer.seated === false) void this.askSeat(this.video.participantSid());
  }

  /** A call about my streams; `busy` (a start or a stop) greys my controls until it answers. */
  private async call(request: () => Promise<StreamsState>, { busy = true } = {}): Promise<CallOutcome> {
    this.setModel(withStreamsCall(this.model, busy, null));
    try {
      const answer = await request();
      this.onStreams(answer, false);
      this.setModel(withStreamsCall(this.model, false, null));
      return "ok";
    } catch (e) {
      this.setModel(withStreamsCall(this.model, false, e instanceof ApiError ? e.message : DEFAULT_ERROR_MESSAGE));
      return e instanceof ApiError && e.reason === "full" ? "full" : "failed";
    }
  }
}
