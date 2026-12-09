import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { onFakeClock } from "@testing/factories/clock.factory";
import { IN_PAGE, LONG_NAME, laidOutCut, restOn, tipShown } from "@testing/factories/cut-name.factory";
import { HeaderActivityRow } from "./header-activity-row.component";

const row = (over: Partial<Parameters<typeof HeaderActivityRow>[0]> = {}) =>
  render(
    <HeaderActivityRow
      who="Ana"
      what="started sharing"
      icon="stream-screen"
      face={{ name: "Ana", hue: 200, photo: null }}
      ago="2 min"
      unseen={false}
      act={null}
      {...over}
    />,
  );

it("is plain text when pressing it does nothing: who, then what happened, and when", () => {
  row();
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText("Ana", IN_PAGE).closest("[data-line=who]")?.parentElement).toHaveTextContent(
    "Ana started sharing",
  );
  expect(screen.getByText("2 min")).toBeInTheDocument();
});

it("is a button named by its label when it does something, WATCH at its end", () => {
  const onPress = vi.fn();
  row({ act: "WATCH", press: { label: "Ana started sharing, 2 min: watch", onPress } });
  screen.getByRole("button", { name: "Ana started sharing, 2 min: watch" }).click();
  expect(onPress).toHaveBeenCalled();
  expect(screen.getByText("WATCH")).toBeInTheDocument();
});

it("says a cut name whole on a rest, where the row is plain text", () => {
  vi.useFakeTimers();
  row({ who: LONG_NAME });
  const name = screen.getByText(LONG_NAME, IN_PAGE);
  laidOutCut(name);
  restOn(name);
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});

it("says a cut name whole when the keyboard reaches the row, where the row is a button", async () => {
  const user = onFakeClock();
  row({ who: LONG_NAME, press: { label: `${LONG_NAME} started sharing`, onPress: vi.fn() } });
  laidOutCut(screen.getByText(LONG_NAME, IN_PAGE));
  await user.tab();
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});

it("shows the name over what happened", () => {
  const { container } = row();
  expect(container.querySelector("[data-line=who]")).toHaveTextContent("Ana");
  expect(container.querySelector("[data-line=what]")).toHaveTextContent("started sharing");
});

it("marks a row not seen yet with a dot, and only that one", () => {
  const { container, rerender } = row({ unseen: true });
  expect(container.querySelector("[data-new-dot]")).not.toBeNull();
  rerender(<HeaderActivityRow who="Ana" what="joined" icon="joined" face={null} ago="now" unseen={false} act={null} />);
  expect(container.querySelector("[data-new-dot]")).toBeNull();
});

it("says Watching, with the eye, for the stream on my stage", () => {
  const { container } = row({ act: "WATCHING", press: { label: "Ana started sharing: watching", onPress: vi.fn() } });
  expect(screen.getByText("Watching")).toBeInTheDocument();
  expect(container.querySelector("[data-watching-mark] svg")).not.toBeNull();
  expect(screen.queryByText("WATCH")).toBeNull();
});
