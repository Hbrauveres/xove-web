import type { MemberView } from "@services/xove-api-service";

export interface AdminMemberRowProps {
  member: MemberView;
  /** Another action is running. */
  busy: boolean;
  /** Their removal is being asked about. */
  asking: boolean;
  /** Asks about their removal (their code), or takes the question back (`null`). */
  onAsk: (id: string | null) => void;
  /** Removes this member (never an admin). */
  onRemove: (code: string) => void;
  /** Opens their profile. */
  onOpen: (code: string) => void;
}
