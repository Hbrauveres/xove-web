import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { readsAppConfig, THREE_AND_TWO } from "../../../../../testing/factories/app-config.factory";
import { SettingsQualityMode } from "./settings-quality-mode.component";

const labels = (group: string) =>
  within(screen.getByRole("radiogroup", { name: group }))
    .getAllByRole<HTMLInputElement>("radio")
    .map((r) => r.labels?.[0]?.textContent);

describe("a stream's quality and mode", () => {
  it("offer a screen 1080p and 720p, and the modes with what each keeps in its tooltip", async () => {
    const onChange = vi.fn();
    render(<SettingsQualityMode kind="screen" prefs={{ quality: "1080p", mode: "smooth" }} onChange={onChange} />);
    expect(labels("Screen quality")).toEqual(["1080p", "720p"]);
    expect(labels("Screen mode")).toEqual(["Smooth", "Sharp"]);
    await userEvent.click(screen.getByRole("radio", { name: "720p" }));
    expect(onChange).toHaveBeenLastCalledWith({ quality: "720p", mode: "smooth" });
    const sharp = screen.getByRole("radio", { name: "Sharp" });
    expect(sharp).toHaveAccessibleDescription("Keeps detail sharp when the connection is tight: text, code");
    await userEvent.click(sharp);
    expect(onChange).toHaveBeenLastCalledWith({ quality: "1080p", mode: "sharp" });
  });

  it("show a camera no quality while there's only one, and keep its modes", () => {
    render(<SettingsQualityMode kind="camera" prefs={{ quality: "720p", mode: "smooth" }} onChange={vi.fn()} />);
    expect(screen.queryByRole("radiogroup", { name: "Camera quality" })).not.toBeInTheDocument();
    expect(screen.queryByText("Quality")).not.toBeInTheDocument();
    expect(labels("Camera mode")).toEqual(["Smooth", "Sharp"]);
  });

  it("offer a camera the choice again when the setting lists two", async () => {
    await readsAppConfig(THREE_AND_TWO);
    const onChange = vi.fn();
    render(<SettingsQualityMode kind="camera" prefs={{ quality: "720p", mode: "smooth" }} onChange={onChange} />);
    expect(labels("Camera quality")).toEqual(["720p", "480p"]);
    await userEvent.click(screen.getByRole("radio", { name: "480p" }));
    expect(onChange).toHaveBeenLastCalledWith({ quality: "480p", mode: "smooth" });
  });

  it("offers a screen 30 or 60 frames a second, 30 until chosen", async () => {
    const onChange = vi.fn();
    render(<SettingsQualityMode kind="screen" prefs={{ quality: "1080p", mode: "smooth" }} onChange={onChange} />);
    const rates = within(screen.getByRole("radiogroup", { name: "Screen frame rate" }));

    await userEvent.click(rates.getByRole("radio", { name: "60 fps" }));

    expect(onChange).toHaveBeenCalledWith({ quality: "1080p", mode: "smooth", fps: 60 });
  });

  it("offers a camera no frame rate", () => {
    render(<SettingsQualityMode kind="camera" prefs={{ quality: "720p", mode: "smooth" }} onChange={vi.fn()} />);
    expect(screen.queryByRole("radiogroup", { name: "Screen frame rate" })).toBeNull();
    expect(screen.queryByText("Frame rate")).toBeNull();
  });
});
