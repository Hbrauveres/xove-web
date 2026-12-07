import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { IN_PAGE, LONG_NAME, laidOutCut, restOn, tipShown } from "@testing/factories/cut-name.factory";
import { HeaderPersonRow } from "./header-person-row.component";

const ana = { id: "P0000003", name: "Ana", hue: 300, online: true };
const row = (mine: boolean, onProfile = vi.fn()) =>
  render(
    <HeaderPersonRow
      person={ana}
      mine={mine}
      onAir={false}
      talking={false}
      note={{ words: "", name: null }}
      kinds={[]}
      onProfile={onProfile}
    />,
  );

it("opens the person's profile from the row", async () => {
  const onProfile = vi.fn();
  row(false, onProfile);

  const button = screen.getByRole("button", { name: /^Ana's profile:/ });
  await userEvent.click(button);

  expect(onProfile).toHaveBeenCalledWith(button);
});

it("marks my own row and names it my profile", () => {
  row(true);

  expect(screen.getByRole("button", { name: /^Your profile:/ })).toHaveTextContent("Ana (you)");
});

it("says a cut name whole in the row's tooltip", () => {
  vi.useFakeTimers();
  render(
    <HeaderPersonRow
      person={{ ...ana, name: LONG_NAME }}
      mine={false}
      onAir={false}
      talking={false}
      note={{ words: "", name: null }}
      kinds={[]}
      onProfile={vi.fn()}
    />,
  );
  laidOutCut(screen.getByText(LONG_NAME, IN_PAGE));
  restOn(screen.getByRole("button"));
  expect(tipShown()).toHaveTextContent(LONG_NAME);
});

it("draws the name in its line, of who they watch, as a name of its own: capped like every name", () => {
  render(
    <HeaderPersonRow
      person={ana}
      mine={false}
      onAir={false}
      talking={false}
      note={{ words: "Watching", name: LONG_NAME }}
      kinds={[]}
      onProfile={vi.fn()}
    />,
  );
  expect(screen.getByRole("button")).toHaveTextContent(`Watching ${LONG_NAME}`);
  expect(screen.getByText(LONG_NAME, IN_PAGE)).not.toHaveTextContent("Watching");
});
