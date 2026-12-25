import { CARD_PROFILE } from "./constants/livekit.constants";
import { isCardCodec } from "./utils/card-codec.util";

/**
 * The browser's side of the graphics card: whether it can encode a 1080p screen at 60 fps, and
 * offering only the card's kind of H.264 while a track is published.
 */

/** Chrome or Edge with a card that takes it; anything else, or a browser that can't say, is false. */
export async function cardCanEncode(): Promise<boolean> {
  try {
    if (!RTCRtpSender.getCapabilities("video")?.codecs.some(isCardCodec)) return false;
    const info = await navigator.mediaCapabilities.encodingInfo({
      type: "webrtc",
      video: {
        contentType: `video/H264;profile-level-id=${CARD_PROFILE};packetization-mode=1`,
        width: 1920,
        height: 1080,
        bitrate: 12_000_000,
        framerate: 60,
      },
    });
    return info.supported && info.powerEfficient;
  } catch {
    return false;
  }
}

/**
 * Runs `publish` with every new video sender offering only the card's codec, so the server can
 * agree on nothing else. LiveKit has no option for the H.264 profile, so the browser's own two
 * methods are replaced for that moment, and put back.
 */
export async function withCardCodecOnly<T>(publish: () => Promise<T>): Promise<T> {
  const transceiver = RTCRtpTransceiver.prototype;
  const connection = RTCPeerConnection.prototype;
  const prefer = transceiver.setCodecPreferences;
  const add = connection.addTransceiver;
  const offerCard = (t: RTCRtpTransceiver) => {
    const all = RTCRtpSender.getCapabilities("video")?.codecs ?? [];
    prefer.call(t, [...all.filter(isCardCodec), ...all.filter((c) => c.mimeType === "video/rtx")]);
  };
  transceiver.setCodecPreferences = function () {
    offerCard(this);
  };
  connection.addTransceiver = function (this: RTCPeerConnection, track, init) {
    const t = add.call(this, track, init);
    if (typeof track !== "string" && track.kind === "video") offerCard(t);
    return t;
  };
  try {
    return await publish();
  } finally {
    transceiver.setCodecPreferences = prefer;
    connection.addTransceiver = add;
  }
}
