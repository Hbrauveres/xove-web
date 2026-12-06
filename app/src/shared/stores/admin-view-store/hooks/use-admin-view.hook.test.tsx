import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthProvider, useAuth } from "@shared/stores/auth-store";
import { aUser, installFakeApi } from "../../../../testing/fakes/api.fake";
import { useAdminView } from "./use-admin-view.hook";

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;

/** The hook for someone signed in, once the sign-in is in. */
async function viewAs(admin: boolean) {
  installFakeApi({ me: aUser({ admin }) });
  const hook = renderHook(() => ({ view: useAdminView(), auth: useAuth() }), { wrapper });
  await waitFor(() => expect(hook.result.current.auth.state.status).toBe("signedIn"));
  return hook;
}

describe("useAdminView", () => {
  it("is off for an admin until switched on, then on", async () => {
    const { result } = await viewAs(true);
    expect(result.current.view.on).toBe(false);
    act(() => result.current.view.set(true));
    expect(result.current.view.on).toBe(true);
  });

  it("is never on for a member, even with the browser holding on", async () => {
    localStorage.setItem("xove.admin.view", "true");
    const { result } = await viewAs(false);
    expect(result.current.view.on).toBe(false);
    expect(result.current.view.chosen).toBe(true);
  });
});
