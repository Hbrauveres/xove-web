import { expect, it } from "vitest";
import { accountAction, accountCopied, accountRowAction, accountTip, moreLabel } from "./account-label.util";

const discord = { network: "DISCORD" as const, handle: "marina", url: null };
const x = { network: "X" as const, handle: "@marina", url: "https://x.com/marina" };

it("says what a tile does: open the link, or copy the name", () => {
  expect(accountAction("Marina", x)).toBe("Open Marina's X, @marina, in a new tab");
  expect(accountAction("your", discord)).toBe("Copy your Discord name, marina");
});

it("names a row by the words it shows first, then what it does", () => {
  expect(accountRowAction("Marina", x)).toBe("@marina, X: open Marina's X in a new tab");
  expect(accountRowAction("your", discord)).toBe("marina, Discord: copy your Discord name");
});

it("names the network and the name when pointed at, and after copying", () => {
  expect(accountTip(discord)).toBe("Discord: marina");
  expect(accountCopied("Marina", discord)).toBe("Copied Marina's Discord name marina");
});

it("says how many more are on the full profile", () => {
  expect(moreLabel("Marina", 2)).toBe("2 more on Marina's profile");
});
