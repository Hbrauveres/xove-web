import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { aProfile } from "@testing/factories/profile.factory";
import { installFakeApi } from "@testing/fakes/api.fake";
import { ProfileSetUpEditor } from "./profile-set-up-editor.component";
import type { ProfileSetUpEditorProps } from "./types/profile-set-up-editor.types";

const opened = (editor: ProfileSetUpEditorProps["editor"]) => {
  installFakeApi();
  vi.spyOn(imageService, "load").mockResolvedValue({ width: 3000, height: 1000, close: () => {} } as ImageBitmap);
  const onLook = vi.fn();
  const mine = { profile: aProfile({ code: "P0000999" }), nameChangesLeft: 3, nextNameChangeAt: null };
  render(
    <ProfileSetUpEditor
      editor={editor}
      mine={mine}
      name="Henrique"
      change={vi.fn()}
      onClose={vi.fn()}
      onLook={onLook}
    />,
  );
  return onLook;
};

it("puts the picture's editor in the card's place, not over the page", () => {
  opened("picture");
  expect(screen.getByRole("region", { name: "Your picture" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("puts the banner's editor in the card's place, telling its look for the glow", () => {
  const onLook = opened("banner");
  expect(screen.getByRole("region", { name: "Your banner" })).toBeInTheDocument();
  expect(onLook).toHaveBeenCalledWith(expect.any(String));
});
