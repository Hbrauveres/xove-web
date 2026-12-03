import { useEffect, useState } from "react";
import { api, apiErrorMessage } from "@services/xove-api-service";
import { SEARCH_FAILED, SEARCH_MIN, SEARCH_PAUSE_MS } from "../constants/header-search.constants";
import type { PeopleSearch } from "../../../../types/people-search.types";

/**
 * Finds members as typing pauses, never on every key: from 2 characters (a whole code has 8). A
 * newer text drops the older search's answer.
 */
export function usePeopleSearch(text: string): PeopleSearch {
  const [search, setSearch] = useState<PeopleSearch>({ status: "idle" });
  const typed = text.trim();
  const long = [...typed].length >= SEARCH_MIN;
  useEffect(() => {
    if (!long) return;
    const asking = new AbortController();
    const pause = setTimeout(() => {
      api.people
        .find(typed, asking.signal)
        .then((results) => setSearch({ status: "done", text: typed, results }))
        .catch((e: unknown) => {
          if (!asking.signal.aborted) setSearch({ status: "failed", message: apiErrorMessage(e, SEARCH_FAILED) });
        });
    }, SEARCH_PAUSE_MS);
    return () => {
      clearTimeout(pause);
      asking.abort();
    };
  }, [typed, long]);
  // Too short: nothing to show, whatever the last search found.
  return long ? search : { status: "idle" };
}
