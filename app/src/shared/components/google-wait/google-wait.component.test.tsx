import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { GoogleWait } from "./google-wait.component";

it("says where to finish, and brings Google's window back or cancels", () => {
  const onShow = vi.fn();
  const onCancel = vi.fn();
  render(<GoogleWait onShow={onShow} onCancel={onCancel} />);
  expect(screen.getByRole("dialog", { name: "Waiting for Google" })).toHaveTextContent(
    "Finish signing in in Google's window",
  );
  fireEvent.click(screen.getByRole("button", { name: "Show Google's window" }));
  expect(onShow).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onCancel).toHaveBeenCalledOnce();
});
