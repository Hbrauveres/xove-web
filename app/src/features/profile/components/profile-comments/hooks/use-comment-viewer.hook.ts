import { useAdminView } from "@shared/stores/admin-view-store";
import { useSignedInMe } from "@shared/stores/auth-store";
import type { CommentViewer } from "../utils/comment-as-seen.util";

/** Who is looking at a profile's comments: the admin view, whether the profile is mine, and my code. */
export function useCommentViewer(mine: boolean): CommentViewer {
  const adminView = useAdminView();
  const me = useSignedInMe();
  return { adminView: adminView.on, mine, me: me?.code ?? null };
}
