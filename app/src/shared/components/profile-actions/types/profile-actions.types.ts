import type { PersonCode } from "@services/xove-api-service";

export interface ProfileActionsProps {
  name: string;
  code: PersonCode;
  mine: boolean;
  /** Leaves out the icon to the page (on the page itself). */
  onPage?: boolean | undefined;
  /** On my own page: what the pencil does there (edit in place); elsewhere it opens my page. */
  onEdit?: (() => void) | undefined;
}
