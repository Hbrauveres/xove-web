import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router";
import { beforeEach, expect, it, vi } from "vitest";
import { aProfile } from "../../../../../testing/factories/profile.factory";
import { codeOf, installFakeApi } from "../../../../../testing/fakes/api.fake";
import { SEARCH_PAUSE_MS } from "./constants/header-search.constants";
import { HeaderSearch } from "./header-search.component";

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
});

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
const pause = () => act(() => vi.advanceTimersByTimeAsync(SEARCH_PAUSE_MS));

/** Where the app is, to see where a result went. */
function Address() {
  const location = useLocation();
  return <output aria-label="address">{`${location.pathname} ${JSON.stringify(location.state)}`}</output>;
}

const search = () =>
  render(
    <MemoryRouter initialEntries={["/room"]}>
      <HeaderSearch />
      <Address />
    </MemoryRouter>,
  );

it("is always open, ready to type in, naming no list while none shows", () => {
  installFakeApi();
  search();

  expect(screen.getByRole("searchbox", { name: "Find someone by name or code" })).toBeVisible();
  expect(screen.getByRole("searchbox")).not.toHaveAttribute("aria-controls");
  expect(screen.queryByRole("button", { name: "Find someone" })).not.toBeInTheDocument();
});

it("finds a person by their code in any case, under People, and opens their full profile over the room", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  const you = user();
  search();

  await you.type(screen.getByRole("searchbox"), codeOf(7).toLowerCase());
  await pause();
  expect(await screen.findByText("People")).toBeInTheDocument();
  await you.click(screen.getByRole("button", { name: "Marina P000-0007" }));

  expect(screen.getByRole("status", { name: "address" })).toHaveTextContent(
    `/u/${codeOf(7)} {"underneath":{"pathname":"/room"`,
  );
  expect(screen.getByRole("searchbox")).toHaveValue("");
});

it("opens the first result with Enter in the field", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" }), aProfile({ code: codeOf(8), name: "Mariana" })];
  const you = user();
  search();

  await you.type(screen.getByRole("searchbox"), "mari");
  await pause();
  await screen.findByText("People");
  await you.keyboard("{Enter}");

  expect(screen.getByRole("status", { name: "address" })).toHaveTextContent(`/u/${codeOf(7)}`);
});

it("hides the results with Escape, keeping the focus in the field, and empties with the ×", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  const you = user();
  search();

  await you.type(screen.getByRole("searchbox"), "ma");
  await pause();
  await screen.findByText("People");
  await you.keyboard("{Escape}");
  expect(screen.queryByText("People")).not.toBeInTheDocument();
  // The focus stays in the field, to go on typing: not on its ×.
  expect(screen.getByRole("searchbox")).toHaveFocus();

  await you.click(screen.getByRole("button", { name: "Clear" }));
  expect(screen.getByRole("searchbox")).toHaveValue("");
});
