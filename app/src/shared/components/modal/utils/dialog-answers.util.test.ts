import type { SyntheticEvent } from "react";
import { expect, it, vi } from "vitest";
import { dialogAnswers } from "./dialog-answers.util";

const dialog = () => ({ isConnected: true, showModal: vi.fn() });
const event = (target: object, currentTarget: object) =>
  ({ target, currentTarget, preventDefault: vi.fn() }) as unknown as SyntheticEvent<HTMLDialogElement>;

it("asks its holder on its own cancel, not on one passed up from a window inside it", () => {
  const onCancel = vi.fn();
  const mine = dialog();
  const answers = dialogAnswers(onCancel, { layer: false });

  answers.onCancel(event(dialog(), mine));
  expect(onCancel).not.toHaveBeenCalled();
  const own = event(mine, mine);
  answers.onCancel(own);
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(own.preventDefault).toHaveBeenCalled();
});

it("opens again when closed while it's still wanted, and only then", () => {
  const mine = dialog();

  dialogAnswers(() => {}, { layer: false }).onClose(event(mine, mine));
  expect(mine.showModal).not.toHaveBeenCalled();
  dialogAnswers(() => {}, { layer: false, keepOpen: true }).onClose(event(mine, mine));
  dialogAnswers(() => {}, { layer: true }).onClose(event(mine, mine));
  expect(mine.showModal).toHaveBeenCalledTimes(2);
});
