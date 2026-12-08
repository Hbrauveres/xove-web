import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfilePreviousNames } from "./profile-previous-names.component";

it("lists the names newest first, with nothing to remove on someone else's", () => {
  render(<ProfilePreviousNames from={{ current: null }} previousNames={["Rafinha", "rafa_gg"]} hiddenNames={[]} />);

  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Rafinha", "rafa_gg"]);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("lets me remove one of mine at once, or all after saying what it does", async () => {
  const onRemove = vi.fn();
  const onRemoveAll = vi.fn();
  render(
    <ProfilePreviousNames
      from={{ current: null }}
      previousNames={["Vee", "H"]}
      hiddenNames={[]}
      onRemove={onRemove}
      onRemoveAll={onRemoveAll}
    />,
  );

  await userEvent.click(screen.getByRole("button", { name: "Remove Vee" }));
  expect(onRemove).toHaveBeenCalledWith("Vee");

  // Remove all asks first (its question is ProfileRemoveAll's); answered, it removes them all.
  await userEvent.click(screen.getByRole("button", { name: "Remove all" }));
  expect(onRemoveAll).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Remove all" }));
  expect(onRemoveAll).toHaveBeenCalledTimes(1);
});

it("shows an admin the names their owner hid, marked", () => {
  render(<ProfilePreviousNames from={{ current: null }} previousNames={[]} hiddenNames={["Ana"]} />);

  expect(screen.getByRole("listitem")).toHaveTextContent("Anahidden");
});
