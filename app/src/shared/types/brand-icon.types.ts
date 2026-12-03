/** A network's mark: its name, and its shape's path. */
export interface BrandIcon {
  title: string;
  path: string;
  /** Its holes are cut by the even-odd rule (a drawing of our own). */
  evenOdd?: boolean;
}
