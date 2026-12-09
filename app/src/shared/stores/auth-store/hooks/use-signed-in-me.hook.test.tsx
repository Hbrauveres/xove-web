import type { ReactNode } from "react";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { AuthContextValue, AuthState } from "../types/auth.types";
import { AuthContext } from "./use-auth.hook";
import { useSignedInMe } from "./use-signed-in-me.hook";

function meWith(state: AuthState) {
  const value: AuthContextValue = {
    state,
    refresh: async () => {},
    signOut: async () => {},
    setUp: async () => {},
    confirm: async () => {},
    retry: () => {},
  };
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
  return renderHook(() => useSignedInMe(), { wrapper }).result.current;
}

describe("useSignedInMe", () => {
  it("gives the one signed in", () => {
    const me = { email: "me@example.com", name: "Me", code: "P0000001", picture: null, status: "MEMBER", admin: false };
    expect(meWith({ status: "signedIn", me } as AuthState)?.code).toBe("P0000001");
  });

  it("is nobody while signed out, loading, or outside the sign-in", () => {
    expect(meWith({ status: "signedOut" })).toBeNull();
    expect(meWith({ status: "loading" })).toBeNull();
    expect(renderHook(() => useSignedInMe()).result.current).toBeNull();
  });
});
