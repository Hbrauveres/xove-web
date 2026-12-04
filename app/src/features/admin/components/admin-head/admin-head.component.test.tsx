import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { AdminHead } from "./admin-head.component";

it("titles Admin, and says how many are waiting and in once they're known", () => {
  const { rerender } = render(<AdminHead place="alone" />);
  expect(screen.getByRole("heading", { level: 1, name: "Admin" })).toBeInTheDocument();
  expect(screen.queryByText(/waiting/)).not.toBeInTheDocument();

  rerender(<AdminHead place="alone" waiting={2} members={5} />);
  expect(screen.getByText("2 waiting · 5 members")).toBeInTheDocument();
});
