import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { IN_PAGE, LONG_NAME, laidOutCut, restOn, tipShown } from "@testing/factories/cut-name.factory";

import { ProfileName } from "./profile-name.component";

it("shows no arrow for someone who never renamed", () => {
  render(<ProfileName name="Marina" previousNames={[]} place="popup" />);

  expect(screen.getByRole("heading", { level: 2, name: "Marina" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Previous names" })).not.toBeInTheDocument();
});

it("opens the previous names, and closes them with Escape", async () => {
  render(<ProfileName name="Rafa" previousNames={["Rafinha", "rafa_gg"]} place="popup" />);

  await userEvent.click(screen.getByRole("button", { name: "Previous names" }));
  expect(screen.getByRole("region", { name: "Previous names" })).toHaveTextContent("Rafinharafa_gg");

  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("dialog", { name: "Previous names" })).not.toBeInTheDocument();
});

it("in the popup, says a cut name whole in its tooltip", () => {
  vi.useFakeTimers();
  render(<ProfileName name={LONG_NAME} previousNames={[]} place="popup" onOpen={vi.fn()} openLabel="Open profile" />);
  const name = screen.getByRole("button", { name: "Open profile" });
  laidOutCut(name);
  restOn(name);
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});

it("on the page, shows the name in full: never cut, so no tooltip", () => {
  vi.useFakeTimers();
  render(<ProfileName name={LONG_NAME} previousNames={[]} place="page" />);
  const name = screen.getByRole("heading", { level: 1, name: LONG_NAME });
  restOn(name);
  expect(tipShown()).toBeNull();
  expect(document.querySelector('[role="tooltip"]')).toBeNull();
});

it("in a popup that opens nothing, still caps the name, whole in its tooltip", () => {
  vi.useFakeTimers();
  render(<ProfileName name={LONG_NAME} previousNames={[]} place="popup" />);
  const name = screen.getByText(LONG_NAME, IN_PAGE);
  laidOutCut(name);
  restOn(name);
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});
