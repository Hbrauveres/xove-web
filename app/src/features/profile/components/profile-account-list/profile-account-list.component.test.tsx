import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import type { Account } from "@services/xove-api-service";
import { ProfileAccountList } from "./profile-account-list.component";

const twitch: Account = { network: "TWITCH", handle: "veres_live", url: "https://twitch.tv/veres_live" };
const steam: Account = { network: "STEAM", handle: "Veres", url: null };
const github: Account = { network: "GITHUB", handle: "Hbrauveres", url: "https://github.com/Hbrauveres" };

function List({ start }: { start: Account[] }) {
  const [accounts, setAccounts] = useState(start);
  return (
    <>
      <ProfileAccountList accounts={accounts} onChange={setAccounts} />
      <output>{accounts.map((a) => a.network).join(",")}</output>
    </>
  );
}
const order = () => screen.getByRole("status").textContent;

it("orders only in order mode: Reorder starts it, hiding the other acts; Done ends it", async () => {
  render(<List start={[twitch, steam, github]} />);
  expect(screen.queryByRole("button", { name: /^Move / })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Reorder" }));
  expect(screen.getByText("Drag to order, or use the arrow keys.")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Add an account" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Change Twitch" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Done" }));
  expect(screen.getByRole("button", { name: "Change Twitch" })).toBeInTheDocument();
  expect(screen.getByText("Where to reach you outside Xovê.")).toBeInTheDocument();
});

it("offers no Reorder with a single account", () => {
  render(<List start={[twitch]} />);
  expect(screen.queryByRole("button", { name: "Reorder" })).toBeNull();
});

it("moves an account with the arrow keys on its row, in order mode", async () => {
  render(<List start={[twitch, steam, github]} />);
  await userEvent.click(screen.getByRole("button", { name: "Reorder" }));

  fireEvent.keyDown(screen.getByRole("button", { name: "Move Twitch, 1 of 3" }), { key: "ArrowDown" });
  expect(order()).toBe("STEAM,TWITCH,GITHUB");
  fireEvent.keyDown(screen.getByRole("button", { name: "Move GitHub, 3 of 3" }), { key: "ArrowUp" });
  expect(order()).toBe("STEAM,GITHUB,TWITCH");
});

it("moves an account dragged over another, in order mode", () => {
  vi.useFakeTimers();
  render(<List start={[twitch, steam, github]} />);
  fireEvent.click(screen.getByRole("button", { name: "Reorder" }));
  const rows = screen.getAllByRole("listitem");
  rows.forEach((row, i) => {
    row.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: i * 50, width: 300, height: 44 });
  });
  const grip = screen.getByRole("button", { name: /Move GitHub/ });

  fireEvent.pointerDown(grip, { pointerId: 1, clientY: 110 });
  fireEvent.pointerMove(grip, { pointerId: 1, clientY: 10 });
  fireEvent.pointerUp(grip, { pointerId: 1 });
  // It glides into its place first.
  act(() => vi.advanceTimersByTime(180));

  expect(order()).toBe("GITHUB,TWITCH,STEAM");
  vi.useRealTimers();
});

it("adds one from the dialog, and removes one", async () => {
  render(<List start={[twitch]} />);

  await userEvent.click(screen.getByRole("button", { name: "Add an account" }));
  await userEvent.click(screen.getByRole("radio", { name: "Steam" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Your name on Steam" }), "Veres");
  await userEvent.click(screen.getByRole("button", { name: "Add" }));
  expect(order()).toBe("TWITCH,STEAM");

  await userEvent.click(screen.getByRole("button", { name: "Remove Twitch" }));
  expect(order()).toBe("TWITCH,STEAM");
  await userEvent.click(screen.getByRole("button", { name: "Keep" }));
  expect(order()).toBe("TWITCH,STEAM");

  await userEvent.click(screen.getByRole("button", { name: "Remove Twitch" }));
  await userEvent.click(screen.getByRole("button", { name: "Remove" }));
  expect(order()).toBe("STEAM");
});

it("changes one in its dialog, from its pencil", async () => {
  render(<List start={[steam]} />);

  await userEvent.click(screen.getByRole("button", { name: "Change Steam" }));
  const name = screen.getByRole("textbox", { name: "Your name on Steam" });
  await userEvent.clear(name);
  await userEvent.type(name, "Veres2");
  await userEvent.click(screen.getByRole("button", { name: "Done" }));

  expect(screen.getByText("Veres2")).toBeInTheDocument();
});

it("with none yet, is a box to fill whose pill opens the dialog", async () => {
  render(<List start={[]} />);

  expect(screen.getByRole("region", { name: "Find me on" })).toHaveAccessibleDescription(/Where friends can find you/);
  await userEvent.click(screen.getByRole("button", { name: "Add an account" }));

  expect(screen.getByRole("dialog")).toBeInTheDocument();
});

it("offers no more past 8", () => {
  const eight: Account[] = (["X", "INSTAGRAM", "TIKTOK", "YOUTUBE", "TWITCH", "DISCORD", "STEAM", "XBOX"] as const).map(
    (network) => ({ network, handle: "v", url: null }),
  );
  render(<List start={eight} />);

  expect(screen.queryByRole("button", { name: "Add an account" })).not.toBeInTheDocument();
  expect(screen.getByText("From the 6th, only on your page.")).toBeInTheDocument();
});
