import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { useAskFirst } from "./use-ask-first.hook";

/** The hook with a button that asks, and the question's two answers. */
function Probe() {
  const { asking, ask, back, done, restBox, askBox } = useAskFirst();
  return (
    <>
      <output>{asking ? "asking" : "at rest"}</output>
      <div ref={restBox}>
        <button type="button" onClick={ask}>
          Ask
        </button>
      </div>
      <fieldset ref={askBox}>
        <button type="button" onClick={done}>
          Yes
        </button>
        <button type="button" onClick={back}>
          No
        </button>
      </fieldset>
    </>
  );
}

it("moves the focus to the safe answer when it asks, and back to the asking button after", async () => {
  render(<Probe />);
  expect(screen.getByRole("status")).toHaveTextContent("at rest");

  await userEvent.click(screen.getByRole("button", { name: "Ask" }));
  expect(screen.getByRole("status")).toHaveTextContent("asking");
  expect(screen.getByRole("button", { name: "No" })).toHaveFocus();

  await userEvent.click(screen.getByRole("button", { name: "No" }));
  expect(screen.getByRole("status")).toHaveTextContent("at rest");
  expect(screen.getByRole("button", { name: "Ask" })).toHaveFocus();
});

it("closes without moving the focus once answered", async () => {
  render(<Probe />);
  await userEvent.click(screen.getByRole("button", { name: "Ask" }));
  await userEvent.click(screen.getByRole("button", { name: "Yes" }));
  expect(screen.getByRole("status")).toHaveTextContent("at rest");
  expect(screen.getByRole("button", { name: "Yes" })).toHaveFocus();
});
