import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfilePreviousNames } from "./profile-previous-names.component";

it("lists the names newest first, with nothing to remove on someone else's", () => {
  render(<ProfilePreviousNames previousNames={["Rafinha", "rafa_gg"]} hiddenNames={[]} />);

  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Rafinha", "rafa_gg"]);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("lets me remove one of mine, or all", async () => {
  const onRemove = vi.fn();
  const onRemoveAll = vi.fn();
  render(
    <ProfilePreviousNames
      previousNames={["Vee", "H"]}
      hiddenNames={[]}
      onRemove={onRemove}
      onRemoveAll={onRemoveAll}
    />,
  );

  await userEvent.click(screen.getByRole("button", { name: "Remove Vee" }));
  await userEvent.click(screen.getByRole("button", { name: "Remove all" }));

  expect(onRemove).toHaveBeenCalledWith("Vee");
  expect(onRemoveAll).toHaveBeenCalled();
});

it("shows an admin the names their owner hid, marked", () => {
  render(<ProfilePreviousNames previousNames={[]} hiddenNames={["Ana"]} />);

  expect(screen.getByRole("listitem")).toHaveTextContent("Anahidden");
});
