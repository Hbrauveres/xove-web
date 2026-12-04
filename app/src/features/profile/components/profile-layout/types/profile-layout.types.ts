import type { ReactNode } from "react";

/** A profile page's pieces, the same in view and edit mode, each put in its place. */
export interface ProfileLayoutProps {
  /** Whose: names the page. */
  label: string;
  banner: ReactNode;
  face: ReactNode;
  /** Beside the picture: the name (or its field), then the actions at the line's end. */
  name: ReactNode;
  actions?: ReactNode;
  /** The left column, and the right one. */
  about: ReactNode;
  accounts: ReactNode;
  /** Under a hairline: edit mode's Cancel and Save. */
  foot?: ReactNode;
}
