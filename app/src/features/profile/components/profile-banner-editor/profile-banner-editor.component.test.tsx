import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { ApiError, type RecentImage } from "@services/xove-api-service";
import { toastStore } from "@shared/stores/toast-store";
import { installFakeApi } from "../../../../testing/fakes/api.fake";
import { aRecentImage } from "../../../../testing/factories/recent-image.factory";
import { ProfileBannerEditor } from "./profile-banner-editor.component";
import type { ProfileBannerEditorProps } from "./types/profile-banner-editor.types";

const violet = { colour: "#7b3fd6", strength: 70, x: 20, y: 30 };
const coral = { colour: "#e0744a", strength: 80, x: 70, y: 40 };
const banner = "/api/people/K7Q4M2XP/banner?v=2";
const colours = { type: "spots" as const, colours: [violet, coral] };
const bitmap = (width: number, height: number) => ({ width, height, close: () => {} }) as ImageBitmap;
const editor = (props: Partial<ProfileBannerEditorProps> = {}, recent: RecentImage[] = []) => {
  const server = installFakeApi();
  server.originals.banner = recent;
  vi.spyOn(imageService, "load").mockResolvedValue(bitmap(3000, 1000));
  const calls = {
    onSave: vi.fn().mockResolvedValue(undefined),
    onRemove: vi.fn().mockResolvedValue(undefined),
    onClose: vi.fn(),
  };
  render(
    <ProfileBannerEditor
      source={{ banner: null, colours, shows: "colours", code: "K7Q4M2XP", hue: 270 }}
      place="dialog"
      face={<span>H</span>}
      random={() => 0.5}
      {...calls}
      {...props}
    />,
  );
  return calls;
};

describe("the banner editor", () => {
  it("opens on the colours that show, and saves them to show", async () => {
    const { onSave, onClose } = editor();
    expect(screen.getByRole("dialog", { name: "Your banner" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Colours" })).toHaveAttribute("aria-selected", "true");
    fireEvent.change(screen.getByRole("slider", { name: "Colour 2's strength" }), { target: { value: "35" } });
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith([
      {
        kind: "look",
        look: { shows: "colours", colours: { type: "spots", colours: [violet, { ...coral, strength: 35 }] } },
      },
    ]);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("opens on Image when the picture shows, Save greyed until something changes", async () => {
    const inUse = aRecentImage({
      code: "BANNER01",
      width: 3000,
      height: 1000,
      crop: { x: 0, y: 0, w: 3000, h: 1000 },
      inUse: true,
    });
    editor({ source: { banner, colours, shows: "image", code: "K7Q4M2XP", hue: 270 } }, [inUse]);
    expect(screen.getByRole("tab", { name: "Image" })).toHaveAttribute("aria-selected", "true");
    await screen.findByLabelText("Your banner: drag to move");
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();

    await userEvent.click(screen.getByRole("tab", { name: "Colours" }));
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
  });

  it("greys Save on Image with no picture", async () => {
    editor();
    await userEvent.click(screen.getByRole("tab", { name: "Image" }));
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    expect(screen.getByText("No image yet")).toBeInTheDocument();
  });

  it("changes nothing on Cancel, Esc or a click outside", async () => {
    const { onSave, onClose } = editor();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    const dialog = screen.getByRole("dialog");
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 100, 400, 300));
    fireEvent.click(dialog, { clientX: 5, clientY: 5 });
    expect(onClose).toHaveBeenCalledTimes(3);
    expect(onSave).not.toHaveBeenCalled();
  });

  it("stays open saying why when the API refuses", async () => {
    const show = vi.spyOn(toastStore, "show");
    const { onClose } = editor({ onSave: vi.fn().mockRejectedValue(new ApiError(400, "That colour isn't one.")) });
    fireEvent.change(screen.getByRole("slider", { name: "Colour 1's strength" }), { target: { value: "13" } });
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(show).toHaveBeenCalledWith("That colour isn't one.");
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
  });

  it("keeps a photo placed on Image while Colours shows the colours, and saves both", async () => {
    vi.spyOn(imageService, "open").mockResolvedValue(bitmap(1800, 600));
    const { onSave } = editor();
    await userEvent.click(screen.getByRole("tab", { name: "Image" }));
    const png = new File([new Uint8Array(8)], "wide.png", { type: "image/png" });
    await userEvent.upload(screen.getByLabelText("Choose a banner file"), png);
    expect(await screen.findByLabelText("Your banner: drag to move")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("tab", { name: "Colours" }));
    expect(screen.queryByLabelText("Your banner: drag to move")).toBeNull();
    expect(screen.getByRole("button", { name: "Colour 1" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Image" }));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledWith([
      { kind: "image", save: { kind: "upload", file: png, crop: { x: 0, y: 0, w: 1800, h: 600 } } },
      { kind: "look", look: { shows: "image", colours } },
    ]);
  });

  it("keeps the dice in the bottom row's left on Colours, rolling and greyed as before; none on Image", async () => {
    editor();
    const row = () => screen.getByRole("button", { name: "Cancel" }).closest("[data-actions]")!;
    expect(row()).toContainElement(screen.getByRole("button", { name: "Random colours" }));
    await userEvent.click(screen.getByRole("button", { name: "Random colours" }));
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    await userEvent.click(screen.getByRole("tab", { name: "Image" }));
    await vi.waitFor(() => expect(screen.queryByRole("button", { name: "Random colours" })).toBeNull());
  });

  it("tells its look as it changes, for the step's glow: the colours' paint, or none on Image", async () => {
    const onLook = vi.fn();
    editor({ onLook });
    const first = onLook.mock.lastCall?.[0];
    expect(first).toEqual(expect.any(String));
    await userEvent.click(screen.getByRole("button", { name: "Random colours" }));
    expect(onLook.mock.lastCall?.[0]).not.toBe(first);
    await userEvent.click(screen.getByRole("tab", { name: "Image" }));
    expect(onLook).toHaveBeenLastCalledWith(null);
  });

  it("in Set up your profile, is the step's card itself, with the face under the banner", () => {
    editor({ place: "step", face: <span>my face</span> });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("region", { name: "Your banner" })).toHaveTextContent("my face");
  });

  it("removes the banner's photo at once after asking, and stays open, empty", async () => {
    const inUse = aRecentImage({
      code: "BANNER01",
      width: 3000,
      height: 1000,
      crop: { x: 0, y: 0, w: 3000, h: 1000 },
      inUse: true,
    });
    const { onRemove, onClose } = editor({ source: { banner, colours, shows: "image", code: "K7Q4M2XP", hue: 270 } }, [
      inUse,
    ]);
    await screen.findByLabelText("Your banner: drag to move");

    await userEvent.click(screen.getByRole("button", { name: "Remove your banner" }));
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));

    expect(onRemove).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(await screen.findByText("No image yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });
});
