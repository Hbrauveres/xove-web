import { LocalVideoTrack, Track, type Room } from "livekit-client";
import { FPS, type SharingConnection, type StreamSettings } from "@services/xove-api-service";
import { QUALITY_SIZES } from "@services/media-devices-service";
import { cardCanEncode, withCardCodecOnly } from "./card-codec.adapter";
import { watchCard } from "./card-watch.service";
import { CARD_GAVE_UP, CARD_HIGH, CARD_LOW } from "./constants/livekit.constants";
import type { CardCopy, Moved, RoomContext, ScreenTracks } from "./types/livekit.types";
import { cardPublishOptions, contentHintOf, screenPublishOptions } from "./utils/publish-options.util";

/**
 * My screen's video, sent one of two ways: as VP9 (one track with its copies), or through the
 * graphics card (two tracks, for 60 fps at 1080p). Keeps which tracks are the current ones.
 */
export class ScreenSendService {
  private readonly ctx: RoomContext;
  private tracks: ScreenTracks | null = null;

  constructor(ctx: RoomContext) {
    this.ctx = ctx;
  }

  /** The track the API knows the stream by, while it's published. */
  get main() {
    const main = this.tracks?.main;
    return main && this.publicationOf(main) ? main : undefined;
  }

  /** The card's small track, when the card is sending. */
  get low() {
    return this.tracks?.low;
  }

  connectionOf(): SharingConnection | null {
    const main = this.tracks?.main;
    return main ? this.connectionFor(main) : null;
  }

  /** Sends a captured screen. The card when it's asked for and takes it; otherwise VP9. */
  async publish(room: Room, video: LocalVideoTrack, prefs: StreamSettings) {
    const card = (await this.wantsCard(prefs)) ? await this.sendByCard(room, video, prefs).catch(() => null) : null;
    this.use(card ?? (await this.sendAsVp9(room, video, prefs)));
    return this.connectionOf();
  }

  /**
   * New settings on the screen being sent. When they need the other way of sending, the new tracks
   * are published beside the old ones, so the stream never stops: the caller tells the API the new
   * connection and then finishes the move.
   */
  async apply(prefs: StreamSettings): Promise<Moved | undefined> {
    const room = this.ctx.room();
    const before = this.tracks;
    if (!room || !before) return undefined;
    await this.resize(before.main, prefs);
    if ((await this.wantsCard(prefs)) === Boolean(before.low)) return undefined;
    const video = this.copyOf(before.main, prefs);
    const after = before.low
      ? await this.sendAsVp9(room, video, prefs)
      : await this.sendByCard(room, video, prefs).catch(() => null);
    if (!after) return undefined;
    before.stopWatching?.();
    const connection = this.connectionFor(after.main);
    if (!connection) {
      await this.remove(after);
      return undefined;
    }
    this.use(after);
    return {
      connection,
      finish: async (accepted) => {
        if (accepted) return this.remove(before);
        this.use(before);
        await this.remove(after);
      },
    };
  }

  /** Stops sending every screen track. */
  async stop() {
    const tracks = this.tracks;
    this.tracks = null;
    if (tracks) await this.remove(tracks);
  }

  private async wantsCard({ fps, quality }: StreamSettings) {
    return fps === FPS.high && quality === "1080p" && (await cardCanEncode());
  }

  /** The running capture at the chosen frame rate, and the sender's limit with it. */
  private async resize(main: LocalVideoTrack, { fps = FPS.standard }: StreamSettings) {
    const { width, height } = QUALITY_SIZES["1080p"];
    const capture = main.mediaStreamTrack;
    if (capture.getSettings?.().frameRate !== fps) {
      await capture.applyConstraints?.({ width, height, frameRate: fps }).catch(() => {
        /* The capture stays as it was: the sender's limit still holds. */
      });
    }
    const sender = main.sender;
    if (!sender) return;
    const parameters = sender.getParameters();
    for (const encoding of parameters.encodings) encoding.maxFramerate = fps;
    await sender.setParameters(parameters).catch(() => {});
  }

  private copyOf(track: LocalVideoTrack, { mode }: StreamSettings) {
    const capture = track.mediaStreamTrack.clone();
    capture.contentHint = contentHintOf(mode);
    const copy = new LocalVideoTrack(capture, undefined, false);
    copy.source = Track.Source.ScreenShare;
    return copy;
  }

  private async sendAsVp9(room: Room, video: LocalVideoTrack, { mode, fps }: StreamSettings): Promise<ScreenTracks> {
    await room.localParticipant.publishTrack(video, {
      ...screenPublishOptions(mode, fps),
      source: Track.Source.ScreenShare,
    });
    return { main: video };
  }

  private async sendByCard(room: Room, video: LocalVideoTrack, prefs: StreamSettings): Promise<ScreenTracks> {
    const low = this.copyOf(video, prefs);
    const send = (track: LocalVideoTrack, copy: CardCopy) =>
      room.localParticipant.publishTrack(track, {
        ...cardPublishOptions(prefs.mode, copy),
        source: Track.Source.ScreenShare,
      });
    try {
      await withCardCodecOnly(async () => {
        await send(video, CARD_HIGH);
        await send(low, CARD_LOW);
      });
      await this.shrink(low);
    } catch (e) {
      await this.remove({ main: low });
      // The capture itself goes on: VP9 sends it next.
      await room.localParticipant.unpublishTrack(video, false).catch(() => {});
      throw e;
    }
    const stopWatching = watchCard(
      () => video.getRTCStatsReport(),
      () => this.gaveUp(),
    );
    return { main: video, low, stopWatching };
  }

  /** The small track, scaled down from whatever was captured. */
  private async shrink(low: LocalVideoTrack) {
    const sender = low.sender;
    if (!sender) return;
    const height = low.mediaStreamTrack.getSettings?.().height ?? CARD_HIGH.height;
    const parameters = sender.getParameters();
    for (const encoding of parameters.encodings) {
      encoding.scaleResolutionDownBy = Math.max(1, height / CARD_LOW.height);
    }
    await sender.setParameters(parameters);
  }

  /** The room hears it, and goes back to 30 fps (which moves the screen to VP9). */
  private gaveUp() {
    this.ctx.update({ error: CARD_GAVE_UP, cardGaveUp: this.ctx.state().cardGaveUp + 1 });
  }

  private use(tracks: ScreenTracks) {
    this.tracks = tracks;
  }

  private publicationOf(track: LocalVideoTrack) {
    const published = this.ctx.room()?.localParticipant.getTrackPublications() ?? [];
    return published.find((p) => p.track === track);
  }

  private connectionFor(track: LocalVideoTrack): SharingConnection | null {
    const participantSid = this.ctx.room()?.localParticipant.sid;
    const trackSid = this.publicationOf(track)?.trackSid;
    return participantSid && trackSid ? { participantSid, trackSid } : null;
  }

  private async remove({ main, low, stopWatching }: ScreenTracks) {
    stopWatching?.();
    const me = this.ctx.room()?.localParticipant;
    if (!me) return;
    for (const track of [low, main]) {
      if (track) await me.unpublishTrack(track, true).catch(() => {});
    }
    this.ctx.refreshLocal();
  }
}
