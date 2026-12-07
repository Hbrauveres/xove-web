import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@services/xove-api-service";
import type { PartLocks } from "@shared/types/banner-palette.types";
import { toastStore } from "@shared/stores/toast-store";
import type { BannerDraft } from "../../../types/banner-draft.types";
import { saveSteps } from "../utils/save-steps.util";
import { useEditorSave } from "./use-editor-save.hook";

const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const violet = { colour: "#7b3fd6", strength: 70, x: 20, y: 30 };
const draft: BannerDraft = {
  tab: "colours",
  palette: { count: 1, colours: [violet, violet, violet], locks: [open(), open(), open()] },
};

const steps = async () => saveSteps(draft, null);

describe("the editor's Save and Cancel", () => {
  it("saves the draft's steps, then closes", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();
    const { result } = renderHook(() => useEditorSave(onSave, onClose));
    await act(() => result.current.save(steps));
    expect(onSave).toHaveBeenCalledWith([
      { kind: "look", look: { shows: "colours", colours: { type: "spots", colours: [violet] } } },
    ]);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("stays open on a refusal, saying why, and Cancel waits while it saves", async () => {
    const show = vi.spyOn(toastStore, "show");
    let refuse: (e: Error) => void = () => undefined;
    const onSave = vi.fn(() => new Promise<void>((_, reject) => (refuse = reject)));
    const onClose = vi.fn();
    const { result } = renderHook(() => useEditorSave(onSave, onClose));
    let saving: Promise<void> = Promise.resolve();
    await act(async () => void (saving = result.current.save(steps)));
    expect(result.current.busy).toBe(true);
    act(() => result.current.cancel());
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => {
      refuse(new ApiError(400, "That colour isn't one."));
      await saving;
    });
    expect(show).toHaveBeenCalledWith("That colour isn't one.");
    expect(result.current.busy).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });
});
