import { useCallback, useEffect, useState } from "react";
import { type Account, api, apiErrorMessage } from "@services/xove-api-service";
import { profileCacheStore } from "@shared/stores/profile-cache-store";
import { toastStore } from "@shared/stores/toast-store";
import { PROFILE_FAILED, SAVE_FAILED } from "../../../constants/profile-words.constants";
import type { MyProfileState, ProfileCall } from "../../../types/my-profile.types";
import { withChange } from "../../../utils/profile-draft.util";

/**
 * My profile, asked for once; every change at the API answers with it as it now is, which the page
 * shows and the popups' cache keeps. A failed change throws, for its caller to say where it happened;
 * a failed save of my accounts is said in the toast.
 */
export function useMyProfile() {
  const [state, setState] = useState<MyProfileState>({ status: "loading" });
  useEffect(() => {
    let current = true;
    api.myProfile
      .current()
      .then((mine) => current && setState({ status: "ready", mine }))
      .catch((e: unknown) => current && setState({ status: "failed", message: apiErrorMessage(e, PROFILE_FAILED) }));
    return () => {
      current = false;
    };
  }, []);
  const change = useCallback(async (call: ProfileCall) => {
    const mine = await call();
    setState({ status: "ready", mine });
    profileCacheStore.put(mine.profile);
    return mine;
  }, []);
  /** My accounts saved at once; a refusal said in the toast, the list then as it was. */
  const saveAccounts = useCallback(
    async (accounts: Account[]) => {
      if (state.status !== "ready") return;
      const mine = state.mine;
      try {
        await change(() => api.myProfile.save(withChange(mine, { accounts })));
      } catch (e) {
        toastStore.show(apiErrorMessage(e, SAVE_FAILED));
      }
    },
    [state, change],
  );
  return { state, change, saveAccounts };
}
