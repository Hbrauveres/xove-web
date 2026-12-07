import { useElapsed } from "../../../hooks/use-elapsed.hook";
import { whatOf } from "../../../utils/what-of.util";
import type { PeopleLiveLineProps } from "./types/people-live-line.types";

/** Under a live name: what they share and for how long ("Screen · 1:12:43"), ticking. */
export function PeopleLiveLine({ sharer }: PeopleLiveLineProps) {
  const elapsed = useElapsed(sharer.since);
  return (
    <>
      {whatOf(sharer)} · {elapsed}
    </>
  );
}
