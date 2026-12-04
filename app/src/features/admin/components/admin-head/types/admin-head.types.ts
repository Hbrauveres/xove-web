export interface AdminHeadProps {
  /** layer: under the layer's floating bar; alone: under the room's header. */
  place: "layer" | "alone";
  /** How many are waiting to get in; none until the lists are read. */
  waiting?: number | undefined;
  /** How many are in; none until the lists are read. */
  members?: number | undefined;
}
