import { GOOGLE_MARK } from "./constants/google-mark.constants";
import type { GoogleMarkProps } from "./types/google-mark.types";

/** Google's "G", in Google's own colours: beside the words of a Google button, or for Google beside an email. */
export function GoogleMark({ size, label }: GoogleMarkProps) {
  const named = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" {...named}>
      {GOOGLE_MARK.map(({ fill, d }) => (
        <path key={fill} fill={fill} d={d} />
      ))}
    </svg>
  );
}
