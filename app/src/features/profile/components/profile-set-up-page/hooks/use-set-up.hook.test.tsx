import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it } from "vitest";
import { AuthProvider } from "@shared/stores/auth-store";
import { MY_CODE } from "@testing/factories/person-code.factory";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { useSetUp } from "./use-set-up.hook";

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;
const newcomer = () =>
  installFakeApi({ me: aUser({ name: "Henrique Brauveres", code: MY_CODE, status: "MEMBER", setUp: true }) });

it("starts with Google's name, and sends it tidied on Continue", async () => {
  const server = newcomer();
  const { result } = renderHook(() => useSetUp("Henrique Brauveres"), { wrapper });
  expect(result.current.name).toBe("Henrique Brauveres");

  act(() => result.current.type("  Rique   B "));
  act(() => result.current.go());

  await waitFor(() => expect(server.calls.find((c) => c.path === "/api/me/set-up")?.body).toEqual({ name: "Rique B" }));
});

it("says what's wrong with the name by the profile's rules, and Continue waits", () => {
  newcomer();
  const { result } = renderHook(() => useSetUp("Henrique"), { wrapper });

  act(() => result.current.type("   "));
  expect(result.current.wrong).toBe("A name needs 2 to 32 characters.");
  act(() => result.current.go());
  expect(result.current.going).toBe(false);
});

it("says the API's refusal until the name changes again", async () => {
  const server = newcomer();
  const { result } = renderHook(() => useSetUp("Henrique"), { wrapper });
  await waitFor(() => expect(server.calls.some((c) => c.path === "/api/me")).toBe(true));
  if (server.me) server.me = { ...server.me, setUp: false };

  act(() => result.current.go());
  await waitFor(() => expect(result.current.wrong).toBe("That was already done."));
  act(() => result.current.type("Henrique B"));
  expect(result.current.wrong).toBeNull();
});

it("forgets the banner's look when its editor closes", () => {
  newcomer();
  const { result } = renderHook(() => useSetUp("Henrique"), { wrapper });

  act(() => result.current.open("banner"));
  act(() => result.current.setLook("red"));
  expect(result.current.look).toBe("red");
  act(() => result.current.close());
  expect([result.current.editor, result.current.look]).toEqual([null, null]);
});
