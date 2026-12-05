import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { ProfileImageControl } from "./profile-image-control.component";

it("its one button opens its window, which closes again", async () => {
  render(
    <ProfileImageControl
      label="Change your banner"
      window={(close) => (
        <dialog open aria-label="Your banner">
          <button type="button" onClick={close}>
            Close
          </button>
        </dialog>
      )}
    />,
  );
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Change your banner" }));
  expect(screen.getByRole("dialog", { name: "Your banner" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Close" }));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
