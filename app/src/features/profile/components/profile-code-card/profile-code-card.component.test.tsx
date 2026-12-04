import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { toastStore } from "@shared/stores/toast-store";
import { ProfileCodeCard } from "./profile-code-card.component";

it("shows the code written out, and copies it saying whose", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  render(<ProfileCodeCard name="Marina" code="K7Q4M2XP" mine={false} />);

  expect(screen.getByRole("region", { name: "Profile code" })).toHaveTextContent("K7Q4-M2XP");
  await userEvent.click(screen.getByRole("button", { name: "Copy profile code" }));

  expect(writeText).toHaveBeenCalledWith("K7Q4-M2XP");
  expect(toastStore.current()?.text).toBe("Copied Marina's code K7Q4-M2XP");
});
