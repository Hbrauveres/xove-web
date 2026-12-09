import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter, Route, Routes } from "react-router";
import { SignedInPage } from "./signed-in.page";

const meta = {
  title: "Sign in/Signed in",
  component: SignedInPage,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={["/signed-in?error=login-failed"]}>
        <Routes>
          <Route path="/signed-in" element={<Story />} />
          <Route path="/sign-in" element={<p>Sign in, saying what went wrong</p>} />
        </Routes>
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof SignedInPage>;

export default meta;

/** In a tab (the browser blocked Google's window), after a failure: it goes on to Sign in. */
export const InATab: StoryObj<typeof meta> = {};
