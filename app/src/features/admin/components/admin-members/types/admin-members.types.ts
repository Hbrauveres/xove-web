import type { MemberView } from "@services/xove-api-service";

export interface AdminMembersProps {
  members: MemberView[];
  busy: boolean;
  /** The member whose removal is being asked about. */
  asking: string | null;
  onAsk: (id: string | null) => void;
  onRemove: (code: string) => void;
  /** Opens a member's profile. */
  onOpen: (code: string) => void;
}
