import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { StageWatchersPill } from "./stage-watchers-pill.component";

const ana = { id: "P0000003", name: "Ana", hue: 300, online: true };
const me = { id: "P0000999", name: "Veres", hue: 20, online: true };

it("opens who's watching, me first, and a row opens that person's profile", async () => {
  const onProfile = vi.fn();
  render(<StageWatchersPill watchers={[ana, me]} sharerName="Bruno" meId="P0000999" onProfile={onProfile} />);

  await userEvent.click(screen.getByRole("button", { name: "2 watching" }));
  expect(screen.getByRole("dialog", { name: "Watching Bruno" })).toHaveTextContent("Watching Bruno2");
  expect(screen.getByRole("dialog")).not.toHaveTextContent("·");
  const rows = screen.getAllByRole("button", { name: /profile:/ });
  expect(rows.map((b) => b.textContent?.split(":")[0])).toEqual(["Your profile", "Ana's profile"]);

  await userEvent.click(rows[1]!);
  expect(onProfile).toHaveBeenCalledWith("P0000003", rows[1]);
});
