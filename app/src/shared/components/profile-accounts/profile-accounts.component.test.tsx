import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { Account } from "@services/xove-api-service";
import { toastStore } from "@shared/stores/toast-store";
import { ProfileAccounts } from "./profile-accounts.component";

const someAccounts = (): Account[] => [
  { network: "INSTAGRAM", handle: "@marina", url: "https://instagram.com/marina" },
  { network: "X", handle: "@marina", url: "https://x.com/marina" },
  { network: "STEAM", handle: "marina", url: null },
  { network: "DISCORD", handle: "marina", url: null },
  { network: "XBOX", handle: "Marina", url: null },
  { network: "GITHUB", handle: "marina", url: "https://github.com/marina" },
  { network: "REDDIT", handle: "u/marina", url: null },
];

it("opens a link in a new tab, passing nothing back", () => {
  render(<ProfileAccounts accounts={someAccounts()} owner="Marina" />);

  const link = screen.getByRole("link", { name: "Open Marina's Instagram, @marina, in a new tab" });
  expect(link).toHaveAttribute("href", "https://instagram.com/marina");
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
});

it("copies a name with no link, and says so", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  render(<ProfileAccounts accounts={someAccounts()} owner="Marina" />);

  await userEvent.click(screen.getByRole("button", { name: "Copy Marina's Discord name, marina" }));

  expect(writeText).toHaveBeenCalledWith("marina");
  expect(toastStore.current()?.text).toBe("Copied Marina's Discord name marina");
});

it("shows the first ones in the owner's order, then how many more, which opens the full profile", async () => {
  const onMore = vi.fn();
  render(<ProfileAccounts accounts={someAccounts()} owner="Marina" limit={5} onMore={onMore} />);

  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(6);
  expect(items[0]).toContainElement(screen.getByRole("link", { name: /Instagram/ }));
  await userEvent.click(screen.getByRole("button", { name: "2 more on Marina's profile" }));
  expect(onMore).toHaveBeenCalled();
});

it("on a page, a row each with the name there and the network, the same action", () => {
  render(<ProfileAccounts accounts={someAccounts().slice(0, 3)} owner="Marina" layout="rows" />);

  const steam = screen.getByRole("button", { name: "marina, Steam: copy Marina's Steam name" });
  expect(steam).toHaveTextContent("marina Steam");
  expect(screen.getByRole("link", { name: /open Marina's Instagram/ })).toHaveTextContent("@marina Instagram");
});
