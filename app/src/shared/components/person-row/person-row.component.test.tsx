import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { IN_PAGE, LONG_NAME, laidOutCut, restOn, tipShown } from "@testing/factories/cut-name.factory";
import { PersonRow } from "./person-row.component";

it("reads as the face, the name, the line under it, then what ends the row", () => {
  const { container } = render(
    <PersonRow face={<i>face</i>} name="Rafa" line="rafa@example.com" end={<button type="button">Remove</button>} />,
  );
  expect(container.firstElementChild).toHaveTextContent(/^faceRafa rafa@example\.comRemove$/);
  expect(screen.getByRole("button", { name: "Remove" })).toBeInTheDocument();
});

it("can say what the row is above the name: Signed in as", () => {
  const { container } = render(<PersonRow face={<i>face</i>} label="Signed in as" name="friend@example.com" />);
  expect(container.firstElementChild).toHaveTextContent(/^faceSigned in as friend@example\.com$/);
});

it("is a button when it does something, giving what holds it the row that was pressed", async () => {
  const onPick = vi.fn();
  render(
    <PersonRow
      face={<i aria-hidden="true">face</i>}
      name="Marina"
      line="Watching Rafa"
      onPick={onPick}
      pickLabel="Marina's profile"
    />,
  );

  // What it does, then the words it shows, so a voice saying what it sees finds it.
  const row = screen.getByRole("button", { name: "Marina's profile: Marina Watching Rafa" });
  await userEvent.click(row);

  expect(onPick).toHaveBeenCalledWith(row);
});

it("a row that does something says the cut name whole in its tooltip, as the keyboard reaches it too", () => {
  vi.useFakeTimers();
  render(<PersonRow face={<i>face</i>} name={LONG_NAME} tip={LONG_NAME} onPick={vi.fn()} pickLabel="Profile" />);
  laidOutCut(screen.getByText(LONG_NAME, IN_PAGE));
  restOn(screen.getByRole("button"));
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});

it("says nothing for a cut line under the name: its tooltip is the row's own name", () => {
  vi.useFakeTimers();
  render(
    <PersonRow
      face={<i>face</i>}
      name="Ana"
      line={`Watching ${LONG_NAME}`}
      tip="Ana"
      onPick={vi.fn()}
      pickLabel="Profile"
    />,
  );
  laidOutCut(screen.getByText(`Watching ${LONG_NAME}`, IN_PAGE));
  restOn(screen.getByRole("button"));
  expect(tipShown()).toBeNull();
});
