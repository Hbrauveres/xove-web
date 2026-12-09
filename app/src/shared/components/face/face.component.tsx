import { useState } from "react";
import { INITIAL_SHARE } from "./constants/face.constants";
import styles from "./face.component.module.css";
import type { FaceProps } from "./types/face.types";
import { faceRing } from "./utils/face-ring.util";
import { initials } from "./utils/initials.util";

/**
 * A person's face: their photo, or their initial; in the room, in their own colour, ringed while live
 * (red, glowing), the ring turning green while my own voice is sent; a tile, on the pages before the
 * room, with two initials. The initials are drawn by the CSS: they're part of the picture, not text
 * to read or to name a button by.
 */
export function Face(props: FaceProps) {
  const [broken, setBroken] = useState(false);
  const size = props.look === "tile" ? undefined : props.size;
  if (props.photo && !broken)
    return (
      <img
        className={props.look === "tile" ? `${styles.photo} ${styles.tile}` : styles.photo}
        src={props.photo}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
      />
    );
  if (props.look === "tile")
    return (
      <span className={`${styles.tile} ${styles.initial}`} data-initial={initials(props.name)} aria-hidden="true" />
    );
  const { name, hue, onAir, talking, ring } = props;
  const initial = name.charAt(0).toUpperCase();
  if (hue === undefined)
    return (
      <span
        className={`${styles.photo} ${styles.initial}`}
        style={{ width: size, height: size, fontSize: props.size * INITIAL_SHARE.account }}
        data-initial={initial}
        aria-hidden="true"
      />
    );
  const { look, ...marks } = faceRing(onAir, ring, talking);
  return (
    <span
      className={`${styles.room} ${look ? styles[look] : ""}`}
      {...marks}
      style={{
        width: size,
        height: size,
        fontSize: props.size * INITIAL_SHARE.room,
        background: `hsl(${hue} 42% 38%)`,
        color: "var(--white)",
      }}
      data-initial={initial}
      aria-hidden="true"
    />
  );
}
