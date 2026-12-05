import { useCallback, useEffect, useRef, useState } from "react";
import { api, apiErrorMessage, type MyProfile } from "@services/xove-api-service";
import { profileCacheStore } from "@shared/stores/profile-cache-store";
import { toastStore } from "@shared/stores/toast-store";
import { PROFILE_FAILED, SAVE_FAILED } from "../../../constants/profile-words.constants";
import type { AccountsChange, MyProfileState, ProfileCall } from "../../../types/my-profile.types";
import { withChange } from "../../../utils/profile-draft.util";

/**
 * My profile, asked for once; every change at the API answers with it as it now is, which the page
 * shows and the popups' cache keeps. Changes go one after the other, each made from the answer to the
 * one before, so quick changes never undo each other. A failed change throws, for its caller to say
 * where it happened; a failed save of my accounts is said in the toast.
 */
export function useMyProfile() {
  const [state, setState] = useState<MyProfileState>({ status: "loading" });
  const latest = useRef<MyProfile | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const show = useCallback((mine: MyProfile) => {
    latest.current = mine;
    setState({ status: "ready", mine });
  }, []);
  useEffect(() => {
    let current = true;
    api.myProfile
      .current()
      .then((mine) => current && show(mine))
      .catch((e: unknown) => current && setState({ status: "failed", message: apiErrorMessage(e, PROFILE_FAILED) }));
    return () => {
      current = false;
    };
  }, [show]);
  const change = useCallback(
    (call: ProfileCall) => {
      const run = queue.current.then(async () => {
        if (!latest.current) throw new Error(PROFILE_FAILED);
        const mine = await call(latest.current);
        show(mine);
        profileCacheStore.put(mine.profile);
        return mine;
      });
      queue.current = run.catch(() => undefined);
      return run;
    },
    [show],
  );
  /** A change to my accounts, made on them as the last save left them; a refusal said in the toast. */
  const saveAccounts = useCallback(
    async (edit: AccountsChange) => {
      try {
        await change((mine) => api.myProfile.save(withChange(mine, { accounts: edit(mine.profile.accounts) })));
      } catch (e) {
        toastStore.show(apiErrorMessage(e, SAVE_FAILED));
      }
    },
    [change],
  );
  return { state, change, saveAccounts };
}
