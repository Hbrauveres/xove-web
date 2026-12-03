import { useState } from "react";
import type { Account, Network } from "@services/xove-api-service";
import { handleProblem, linkProblem, tidyLine } from "../../../utils/name-check.util";

/**
 * The account being written: its network, the name there and the link. The name's problem shows
 * once Add was tried; the link's as it's typed. `done` gives the account as it's kept, or null.
 */
export function useAccountForm(account: Account | null) {
  const [network, setNetwork] = useState<Network | null>(account?.network ?? null);
  const [handle, setHandle] = useState(account?.handle ?? "");
  const [url, setUrl] = useState(account?.url ?? "");
  const [tried, setTried] = useState(false);
  const wrongLink = linkProblem(url);
  const done = (): Account | null => {
    setTried(true);
    if (!network || handleProblem(handle) || wrongLink) return null;
    return { network, handle: tidyLine(handle), url: url.trim() || null };
  };
  return {
    network,
    setNetwork,
    handle,
    setHandle,
    url,
    setUrl,
    wrongHandle: tried ? handleProblem(handle) : null,
    wrongLink,
    done,
  };
}
