import type { ReactNode } from "react";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Me } from "@services/xove-api-service";
import type { AuthContextValue, AuthState } from "../types/auth.types";
import { AuthContext } from "./use-auth.hook";
import { useIsAdmin } from "./use-is-admin.hook";

const me = (admin: boolean): Me => ({
  email: "me@example.com",
  name: "Me",
  code: "P0000001",
  picture: null,
  status: "MEMBER",
  admin,
});

function isAdminWith(state: AuthState) {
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
  return renderHook(() => useIsAdmin(), { wrapper }).result.current;
}

describe("useIsAdmin", () => {
  it("is yes only for a signed-in admin", () => {
    expect(isAdminWith({ status: "signedIn", me: me(true) })).toBe(true);
    expect(isAdminWith({ status: "signedIn", me: me(false) })).toBe(false);
    expect(isAdminWith({ status: "loading" })).toBe(false);
  });

  it("is no outside the sign-in", () => {
    expect(renderHook(() => useIsAdmin()).result.current).toBe(false);
  });
});
