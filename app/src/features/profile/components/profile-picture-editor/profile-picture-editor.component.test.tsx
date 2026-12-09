import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { installFakeApi } from "../../../../testing/fakes/api.fake";
import { aRecentImage } from "../../../../testing/factories/recent-image.factory";
import { ProfilePictureEditor } from "./profile-picture-editor.component";

const bitmap = () => ({ width: 1200, height: 800, close: () => {} }) as ImageBitmap;

/** My picture's editor over a fake API holding `list`, each original loading as a 1200 × 800 photo. */
function editor(list = [aRecentImage({ code: "INUSE001", inUse: true }), aRecentImage({ code: "OLDONE01" })]) {
  const server = installFakeApi();
  server.originals.picture = list;
  vi.spyOn(imageService, "load").mockResolvedValue(bitmap());
  const calls = {
    onSave: vi.fn().mockResolvedValue(undefined),
    onRemove: vi.fn().mockResolvedValue(undefined),
    onClose: vi.fn(),
  };
  render(<ProfilePictureEditor place="dialog" banner={null} initial={<span>H</span>} {...calls} />);
  return calls;
}

const photo = () => screen.findByLabelText("Your picture: drag to move");

it("opens on my picture, named on its photo, with nothing to save until it moves", async () => {
  editor();

  expect(screen.getByRole("dialog", { name: "Your picture" })).toBeInTheDocument();
  fireEvent.keyDown(await photo(), { key: "ArrowLeft" });

  expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
});

it("saves only the new crop of the photo in use, and closes", async () => {
  const { onSave, onClose } = editor();
  const save = screen.getByRole("button", { name: "Save" });
  expect(save).toBeDisabled();

  fireEvent.wheel(await photo(), { deltaY: -200 });
  await userEvent.click(save);

  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ kind: "crop", original: "INUSE001" }));
  expect(onClose).toHaveBeenCalled();
});

it("picks a recent one, which can then be saved", async () => {
  const { onSave } = editor();
  await photo();

  await userEvent.click(screen.getAllByRole("button", { name: "Use this picture" })[1]!);
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ kind: "crop", original: "OLDONE01" }));
});

it("asks before removing, in front of it; Keep leaves everything", async () => {
  const { onRemove } = editor();
  await photo();

  await userEvent.click(screen.getByRole("button", { name: "Remove your picture" }));
  expect(screen.getByRole("dialog", { name: "Remove your picture?" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Keep" }));

  expect(screen.queryByRole("dialog", { name: "Remove your picture?" })).toBeNull();
  expect(onRemove).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog", { name: "Your picture" })).toBeInTheDocument();
});

it("after Remove stays open, empty, offering my initial to choose one, and Recent", async () => {
  const { onRemove, onClose } = editor();
  await photo();

  await userEvent.click(screen.getByRole("button", { name: "Remove your picture" }));
  await userEvent.click(screen.getByRole("button", { name: "Remove" }));

  expect(onRemove).toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
  expect(await screen.findByRole("button", { name: "Choose a picture" })).toHaveTextContent("H");
  expect(screen.getByRole("region", { name: "Recent" })).toBeInTheDocument();
});

it("with no picture, opens on my initial, and Escape closes it without saving", async () => {
  const { onSave, onClose } = editor([]);

  expect(await screen.findByRole("button", { name: "Choose a picture" })).toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "Recent" })).toBeNull();
  fireEvent(screen.getByRole("dialog", { name: "Your picture" }), new Event("cancel"));

  expect(onClose).toHaveBeenCalled();
  expect(onSave).not.toHaveBeenCalled();
});

it("zooms with the wheel anywhere on the card, its bottom row too", async () => {
  editor();
  await photo();
  const zoom = screen.getByRole("slider", { name: /zoom/i });
  const before = Number(zoom.getAttribute("aria-valuenow") ?? (zoom as HTMLInputElement).value);

  fireEvent.wheel(screen.getByRole("button", { name: "Cancel" }), { deltaY: -200 });

  expect(Number((zoom as HTMLInputElement).value)).toBeGreaterThan(before);
});

it("shows the photo area dark, not my initial, while the picture in use is coming", async () => {
  const server = installFakeApi();
  server.originals.picture = [aRecentImage({ code: "INUSE001", inUse: true })];
  const load = vi.spyOn(imageService, "load").mockReturnValue(new Promise(() => {}));
  render(
    <ProfilePictureEditor
      place="dialog"
      banner={null}
      initial={<span>H</span>}
      onSave={vi.fn()}
      onRemove={vi.fn()}
      onClose={vi.fn()}
    />,
  );

  await vi.waitFor(() => expect(load).toHaveBeenCalled());

  expect(screen.queryByRole("button", { name: "Choose a picture" })).toBeNull();
});

it("in Set up your profile, is the step's card itself, not a window, with my banner along its top", async () => {
  installFakeApi().originals.picture = [];
  render(
    <ProfilePictureEditor
      place="step"
      banner={<span>my banner</span>}
      initial={<span>H</span>}
      onSave={vi.fn()}
      onRemove={vi.fn()}
      onClose={vi.fn()}
    />,
  );

  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("region", { name: "Your picture" })).toHaveTextContent("my banner");
  expect(await screen.findByRole("button", { name: "Choose a picture" })).toBeInTheDocument();
});
