import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { AuthProvider } from "@shared/stores/auth-store";
import { SignInPage } from "./sign-in.page";

const meta = {
  title: "Sign in/Page",
  component: SignInPage,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <AuthProvider>
          <Story />
        </AuthProvider>
      </MemoryRouter>
    ),
  ],
  args: { kind: "sign-in" },
} satisfies Meta<typeof SignInPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Sign in: Google only, and the way to Create your account. */
export const SignIn: Story = {};
/** Create your account: the same card, its own words. */
export const CreateAccount: Story = { args: { kind: "create-account" } };
