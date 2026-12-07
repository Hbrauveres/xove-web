import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { AccessRequestView } from "@services/xove-api-service";
import { IN_PAGE, LONG_NAME, laidOutCut, restOn, tipShown } from "../../../../testing/factories/cut-name.factory";
import { AdminRequestCard } from "./admin-request-card.component";

const bruno = (): AccessRequestView => ({
  code: "P0000007",
  email: "bruno@example.com",
  name: "Bruno",
  avatarUrl: null,
  message: "it's me",
  createdAt: "2026-11-14T10:00:00Z",
});

it("shows who asks, when, and their note, quoted", () => {
  vi.setSystemTime(new Date("2026-11-14T10:03:00Z"));
  render(<AdminRequestCard request={bruno()} busy={false} onApprove={vi.fn()} onDecline={vi.fn()} />);
  expect(screen.getByText("Bruno", IN_PAGE)).toBeInTheDocument();
  expect(screen.getByText("bruno@example.com")).toBeInTheDocument();
  expect(screen.getByText("“it's me”")).toBeInTheDocument();
  expect(screen.getByText("3 min ago")).toHaveAttribute("datetime", "2026-11-14T10:00:00Z");
});

it("approves or declines this request", async () => {
  const onApprove = vi.fn();
  const onDecline = vi.fn();
  render(<AdminRequestCard request={bruno()} busy={false} onApprove={onApprove} onDecline={onDecline} />);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Approve" }));
  await user.click(screen.getByRole("button", { name: "Decline" }));
  expect(onApprove).toHaveBeenCalledWith("P0000007");
  expect(onDecline).toHaveBeenCalledWith("P0000007");
});

it("waits while another action runs, and leaves out a note never written", () => {
  render(<AdminRequestCard request={{ ...bruno(), message: null }} busy onApprove={vi.fn()} onDecline={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Approve" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Decline" })).toBeDisabled();
  expect(screen.queryByText(/“/)).not.toBeInTheDocument();
});

it("says a cut name whole in the tooltip", () => {
  vi.useFakeTimers();
  render(
    <AdminRequestCard request={{ ...bruno(), name: LONG_NAME }} busy={false} onApprove={vi.fn()} onDecline={vi.fn()} />,
  );
  const name = screen.getByText(LONG_NAME, IN_PAGE);
  laidOutCut(name);
  restOn(name);
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});
