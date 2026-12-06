import { useAdminView } from "./use-admin-view.hook";

/** The names a profile's owner hid, as the one looking sees them: only with the admin view on. */
export function useHiddenNamesAsSeen(hiddenNames: string[] | undefined): string[] | undefined {
  return useAdminView().on ? hiddenNames : undefined;
}
