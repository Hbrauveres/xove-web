import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { AuthProvider } from "@shared/stores/auth-store";
import { aUser, installFakeApi } from "@testing/fakes/api.fake";
import { useCommentViewer } from "./use-comment-viewer.hook";

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;

it("says who is looking, once signed in, with the admin view off", async () => {
  installFakeApi({ me: aUser({ code: "P0000001", admin: true }) });
  const { result } = renderHook(() => useCommentViewer(true), { wrapper });
  await waitFor(() => expect(result.current.me).toBe("P0000001"));
  expect(result.current).toEqual({ adminView: false, mine: true, me: "P0000001" });
});
