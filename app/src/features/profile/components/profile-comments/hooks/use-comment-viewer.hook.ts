import { useMemo } from "react";
import { useAdminView } from "@shared/stores/admin-view-store";
import { useSignedInMe } from "@shared/stores/auth-store";
import type { CommentViewer } from "../types/profile-comments.types";

/** Who is looking at a profile's comments: the admin view, whether the profile is mine, and my code. */
export function useCommentViewer(mine: boolean): CommentViewer {
  const adminView = useAdminView().on;
  const me = useSignedInMe()?.code ?? null;
  return useMemo(() => ({ adminView, mine, me }), [adminView, mine, me]);
}
