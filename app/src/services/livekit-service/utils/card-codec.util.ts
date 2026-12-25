import { CARD_PROFILE } from "../constants/livekit.constants";

/** The one codec the graphics card is offered. */
export function isCardCodec({ mimeType, sdpFmtpLine = "" }: { mimeType: string; sdpFmtpLine?: string }): boolean {
  return (
    mimeType === "video/H264" &&
    sdpFmtpLine.includes(`profile-level-id=${CARD_PROFILE}`) &&
    sdpFmtpLine.includes("packetization-mode=1")
  );
}
