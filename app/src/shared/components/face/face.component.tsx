import { useState } from "react";
import { rem } from "@shared/utils/rem.util";
import { INITIAL_SHARE } from "./constants/face.constants";
import styles from "./face.component.module.css";
import type { FaceProps } from "./types/face.types";
import { faceRing } from "./utils/face-ring.util";
import { initials } from "./utils/initials.util";

/**
 * A person's face: their photo, or their initial; in the room, in their own colour, ringed while live
 * (red, glowing), the ring turning green while their voice is heard (mine: while it's sent), photo or
 * initial alike; a tile, on the pages before the room, with two initials. The initials are drawn by
 * the CSS: they're part of the picture, not text to read or to name a button by.
 */
export function Face(props: FaceProps) {
  const [broken, setBroken] = useState(false);
  const photo = broken ? undefined : props.photo;
  const tile = props.look === "tile";
  const size = tile ? undefined : props.size;
  const img = (className: string) => (
    <img
      className={className}
      src={photo ?? undefined}
      alt=""
      style={size === undefined ? undefined : { width: rem(size), height: rem(size) }}
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
    />
  );
  if (tile)
    return photo ? (
      img(`${styles.photo} ${styles.tile}`)
    ) : (
      <span className={`${styles.tile} ${styles.initial}`} data-initial={initials(props.name)} aria-hidden="true" />
    );
  const { look, ...marks } = faceRing(props.onAir, props.ring, props.talking);
  const frame = size === undefined ? {} : { width: rem(size), height: rem(size) };
  // Ringed, a photo sits in the same frame as an initial, so the ring (inside the edge too) is drawn alike.
  if (photo)
    return look ? (
      <span className={`${styles.room} ${styles.framed} ${styles[look]}`} {...marks} style={frame}>
        {img(`${styles.photo} ${styles.fill}`)}
      </span>
    ) : (
      img(styles.photo ?? "")
    );
  const initial = props.name.charAt(0).toUpperCase();
  if (props.hue === undefined) {
    const account = { ...frame, fontSize: rem(props.size * INITIAL_SHARE.account) };
    return (
      <span className={`${styles.photo} ${styles.initial}`} style={account} data-initial={initial} aria-hidden="true" />
    );
  }
  const colour = `hsl(${props.hue} 42% 38%)`;
  const room = { ...frame, fontSize: rem(props.size * INITIAL_SHARE.room), background: colour, color: "var(--white)" };
  const ringed = look ? `${styles.room} ${styles[look]}` : styles.room;
  return <span className={ringed} {...marks} style={room} data-initial={initial} aria-hidden="true" />;
}
