import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { AuthProvider, useAuth } from "@shared/stores/auth-store";
import { aUser, installFakeApi } from "../../../../testing/fakes/api.fake";
import { adminViewStore } from "../admin-view.store";
import { useHiddenNamesAsSeen } from "./use-hidden-names-as-seen.hook";

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;

it("gives an admin the hidden names only once the admin view is on", async () => {
  installFakeApi({ me: aUser({ admin: true }) });
  const { result } = renderHook(() => ({ names: useHiddenNamesAsSeen(["Nina"]), auth: useAuth() }), { wrapper });
  await waitFor(() => expect(result.current.auth.state.status).toBe("signedIn"));
  expect(result.current.names).toBeUndefined();
  act(() => adminViewStore.set(true));
  expect(result.current.names).toEqual(["Nina"]);
});
