import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { installFakeApi } from "../../../../testing/fakes/api.fake";
import { aRecentImage } from "../../../../testing/factories/recent-image.factory";
import { useImageEditor } from "../../hooks/use-image-editor.hook";
import { ProfileBannerImage } from "./profile-banner-image.component";

/** The tab over a real image editor, the API holding `list`. */
function tab(list = [aRecentImage({ code: "INUSE001", inUse: true }), aRecentImage({ code: "OLDONE01" })]) {
  installFakeApi().originals.banner = list;
  vi.spyOn(imageService, "load").mockResolvedValue({ width: 3000, height: 1000, close: () => {} } as ImageBitmap);
  const onAdd = vi.fn();
  function WithEditor() {
    return <ProfileBannerImage editor={useImageEditor("banner")} onAdd={onAdd} />;
  }
  const view = render(<WithEditor />);
  return { onAdd, view };
}

it("shows the zoom and Recent, no full-picture preview (the photo is placed on the banner itself); + adds one", async () => {
  const { onAdd, view } = tab();

  expect(await screen.findByRole("button", { name: "Add a new banner" })).toBeInTheDocument();
  await vi.waitFor(() => expect(screen.getByRole("slider")).toBeEnabled());
  expect(view.container.querySelector("[data-overview]")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Add a new banner" }));

  expect(onAdd).toHaveBeenCalled();
});

it("with no banner and none before, has only the zoom, waiting", async () => {
  const { view } = tab([]);

  await vi.waitFor(() => expect(screen.getByRole("slider")).toBeDisabled());
  expect(view.container.querySelector("[data-overview]")).toBeNull();
  expect(screen.queryByRole("region", { name: "Recent" })).toBeNull();
});
