import type { PersonCode } from "@services/xove-api-service";

export interface ProfileActionsProps {
  name: string;
  code: PersonCode;
  mine: boolean;
  /** On the page itself: buttons with their words, no icon to the page. */
  onPage?: boolean | undefined;
  /** On my own page: what the pencil does there (edit in place); elsewhere it opens my page. */
  onEdit?: (() => void) | undefined;
}
