import { vi } from "vitest";

const H264 = { mimeType: "video/H264", sdpFmtpLine: "profile-level-id=42001f;packetization-mode=1" };
const VP9 = { mimeType: "video/VP9" };
const RTX = { mimeType: "video/rtx" };

/** Plays a browser with a graphics card that encodes (or one that doesn't, `efficient: false`). */
export function withGraphicsCard({ efficient = true } = {}) {
  const offered: unknown[][] = [];
  class Transceiver {
    setCodecPreferences(codecs: unknown[]) {
      offered.push(codecs);
    }
  }
  class PeerConnection {
    addTransceiver(_track: unknown, _init?: unknown) {
      return new Transceiver();
    }
  }
  vi.stubGlobal("RTCRtpSender", { getCapabilities: () => ({ codecs: [VP9, H264, RTX] }) });
  vi.stubGlobal("RTCRtpTransceiver", Transceiver);
  vi.stubGlobal("RTCPeerConnection", PeerConnection);
  const encodingInfo = vi.fn(async () => ({ supported: true, powerEfficient: efficient }));
  Object.defineProperty(navigator, "mediaCapabilities", { value: { encodingInfo }, configurable: true });
  return { offered, Transceiver, PeerConnection, cardCodecs: [H264, RTX], encodingInfo };
}
