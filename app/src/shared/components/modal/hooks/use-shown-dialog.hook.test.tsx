import { render } from "@testing-library/react";
import { createRef } from "react";
import { expect, it } from "vitest";
import { useShownDialog } from "./use-shown-dialog.hook";

function Shown({ given }: { given: React.RefObject<HTMLDialogElement | null> }) {
  const { setDialog } = useShownDialog(given);
  return <dialog ref={setDialog} />;
}

it("shows the dialog as a modal, hands it to the holder's ref, and closes it when it leaves", () => {
  const given = createRef<HTMLDialogElement>();
  const { unmount } = render(<Shown given={given} />);
  const dialog = given.current!;
  expect(dialog.open).toBe(true);
  unmount();
  expect(dialog.open).toBe(false);
});
