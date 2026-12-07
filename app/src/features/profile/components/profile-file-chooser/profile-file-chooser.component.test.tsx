import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ProfileFileChooser } from "./profile-file-chooser.component";

it("hands over the chosen image, and the same one again when it's chosen twice", async () => {
  const onChoose = vi.fn();
  render(<ProfileFileChooser label="Choose a picture file" onChoose={onChoose} ref={null} />);
  const file = new File([new Uint8Array(8)], "me.png", { type: "image/png" });
  const chooser = screen.getByLabelText("Choose a picture file");

  await userEvent.upload(chooser, file);
  await userEvent.upload(chooser, file);

  expect(onChoose).toHaveBeenCalledTimes(2);
  expect(onChoose).toHaveBeenCalledWith(file);
  expect(chooser).toHaveAttribute("accept", expect.stringContaining("image/png"));
});
