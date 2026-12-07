import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { aRecentImage } from "../../../../testing/factories/recent-image.factory";
import { ProfileRecentRow } from "./profile-recent-row.component";

const row = (shown: string | null = "INUSE001") => {
  const calls = { onAdd: vi.fn(), onPick: vi.fn(), onForget: vi.fn() };
  const list = [aRecentImage({ code: "INUSE001", inUse: true }), aRecentImage({ code: "OLDONE01" })];
  render(<ProfileRecentRow kind="picture" list={list} shown={shown} {...calls} />);
  return { list, ...calls };
};

it("rings the one in the editor, and loads another on a click", async () => {
  const { list, onPick } = row();
  const [inUse, old] = screen.getAllByRole("button", { name: "Use this picture" });

  expect(inUse).toHaveAttribute("aria-pressed", "true");
  expect(old).toHaveAttribute("aria-pressed", "false");
  await userEvent.click(old!);
  expect(onPick).toHaveBeenCalledWith(list[1]);
});

it("forgets one with its ×, but never the one in use", async () => {
  const { onForget } = row();

  const forget = screen.getAllByRole("button", { name: "Forget this picture" });
  expect(forget).toHaveLength(1);
  await userEvent.click(forget[0]!);
  expect(onForget).toHaveBeenCalledWith("OLDONE01");
});

it("starts with a + for a new one", async () => {
  const { onAdd } = row(null);

  await userEvent.click(screen.getByRole("button", { name: "Add a new picture" }));
  expect(onAdd).toHaveBeenCalled();
});
