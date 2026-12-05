import type { Account } from "@services/xove-api-service";
import type { AccountsChange } from "../../../types/my-profile.types";
import { moved } from "./moved.util";

/**
 * The changes the list makes to my accounts, each made on the list as the last save left it (not as it
 * showed when asked), so that quick changes in a row all count.
 */

/** One account put in: in its network's place, or a new network at the end. */
export const putting =
  (account: Account): AccountsChange =>
  (list) => {
    const at = list.findIndex((a) => a.network === account.network);
    return at < 0 ? [...list, account] : list.map((a, i) => (i === at ? account : a));
  };

/** One network's account taken out. */
export const removing =
  (account: Account): AccountsChange =>
  (list) =>
    list.filter((a) => a.network !== account.network);

/** One network's account moved up (−1) or down (+1), from where it now is. */
export const movingBy =
  (account: Account, by: number): AccountsChange =>
  (list) => {
    const at = list.findIndex((a) => a.network === account.network);
    return at < 0 ? list : moved(list, at, at + by);
  };

/** The accounts in a dropped order; any not in it (added meanwhile) after, as they were. */
export const inOrderOf =
  (order: Account[]): AccountsChange =>
  (list) => {
    const place = (a: Account) => {
      const at = order.findIndex((o) => o.network === a.network);
      return at < 0 ? order.length : at;
    };
    return [...list].sort((a, b) => place(a) - place(b));
  };
