import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { aProfile } from "../../../../../testing/factories/profile.factory";
import { codeOf, installFakeApi, MY_CODE } from "../../../../../testing/fakes/api.fake";
import { ROLL_MS } from "@shared/constants/roll.constants";
import { SEARCH_PAUSE_MS } from "./constants/header-search.constants";
import { HeaderSearch } from "./header-search.component";

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
});

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
const pause = () => act(() => vi.advanceTimersByTimeAsync(SEARCH_PAUSE_MS));

it("unrolls into a field with the keyboard in it, and folds back with Escape", async () => {
  installFakeApi();
  const you = user();
  render(<HeaderSearch meId={MY_CODE} />);

  await you.click(screen.getByRole("button", { name: "Find someone" }));
  expect(screen.getByRole("searchbox", { name: "Find someone by name or code" })).toHaveFocus();
  await act(() => vi.advanceTimersByTimeAsync(ROLL_MS));
  expect(screen.getByRole("searchbox").closest("[data-rolled]")).toHaveAttribute("data-rolled", "out");

  await you.keyboard("{Escape}");
  expect(screen.getByRole("searchbox").closest("[data-rolled]")).toHaveAttribute("data-rolled", "up");
  await act(() => vi.advanceTimersByTimeAsync(ROLL_MS));
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Find someone" })).toHaveFocus();
});

it("finds a person by their code in any case, and opens their profile", async () => {
  const server = installFakeApi();
  server.profiles = [aProfile({ code: codeOf(7), name: "Marina" })];
  const you = user();
  render(<HeaderSearch meId={MY_CODE} />);

  await you.click(screen.getByRole("button", { name: "Find someone" }));
  await you.type(screen.getByRole("searchbox"), codeOf(7).toLowerCase());
  await pause();
  await you.click(await screen.findByRole("button", { name: "Marina P000-0007" }));

  expect(screen.getByText("Code")).toBeInTheDocument();
  expect(await screen.findByRole("dialog", { name: "Marina's profile" })).toBeInTheDocument();
});

it("folds back with the ×, emptied", async () => {
  installFakeApi();
  const you = user();
  render(<HeaderSearch meId={MY_CODE} />);

  await you.click(screen.getByRole("button", { name: "Find someone" }));
  await you.type(screen.getByRole("searchbox"), "ma");
  await you.click(screen.getByRole("button", { name: "Clear" }));
  await act(() => vi.advanceTimersByTimeAsync(ROLL_MS));

  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
});
