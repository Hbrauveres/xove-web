import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { IN_PAGE } from "../../../../testing/factories/cut-name.factory";
import { AdminMemberRow } from "./admin-member-row.component";

const ana = () => ({ code: "P0000002", email: "ana@example.com", name: "Ana Souza", avatarUrl: null, admin: false });

it("shows a member's name and email, and asks about their removal by their id", async () => {
  const onAsk = vi.fn();
  render(
    <AdminMemberRow member={ana()} busy={false} asking={false} onAsk={onAsk} onRemove={vi.fn()} onOpen={vi.fn()} />,
  );
  expect(screen.getByText("Ana Souza", IN_PAGE)).toBeInTheDocument();
  expect(screen.getByText("ana@example.com")).toBeInTheDocument();
  await userEvent.setup().click(screen.getByRole("button", { name: "Remove" }));
  expect(onAsk).toHaveBeenCalledWith("P0000002");
});

it("while asked about, removes them by their id, or takes the question back", async () => {
  const onAsk = vi.fn();
  const onRemove = vi.fn();
  render(<AdminMemberRow member={ana()} busy={false} asking onAsk={onAsk} onRemove={onRemove} onOpen={vi.fn()} />);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Remove" }));
  expect(onRemove).toHaveBeenCalledWith("P0000002");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onAsk).toHaveBeenCalledWith(null);
});

it("never offers to remove an admin: it says Admin instead", () => {
  render(
    <AdminMemberRow
      member={{ ...ana(), admin: true }}
      busy={false}
      asking={false}
      onAsk={vi.fn()}
      onRemove={vi.fn()}
      onOpen={vi.fn()}
    />,
  );
  expect(screen.getByText("Admin")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Remove/ })).not.toBeInTheDocument();
});

it("opens a member's profile from their name", async () => {
  const onOpen = vi.fn();
  render(
    <AdminMemberRow member={ana()} busy={false} asking={false} onAsk={vi.fn()} onRemove={vi.fn()} onOpen={onOpen} />,
  );

  await userEvent.click(screen.getByRole("button", { name: `Open ${ana().name}'s profile` }));

  expect(onOpen).toHaveBeenCalledWith("P0000002");
});
