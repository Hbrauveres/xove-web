import { useCallback, useEffect, useState } from "react";
import { api, apiErrorMessage } from "@services/xove-api-service";
import { profileCacheStore } from "@shared/stores/profile-cache-store";
import { PROFILE_FAILED } from "../../../constants/profile-words.constants";
import type { MyProfileState, ProfileCall } from "../../../types/my-profile.types";

/**
 * My profile, asked for once; every change at the API answers with it as it now is, which the page
 * shows and the popups' cache keeps. A failed change throws, for its caller to say where it happened.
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
  return { state, change };
}
