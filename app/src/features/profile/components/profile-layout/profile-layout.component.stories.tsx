import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileLayout } from "./profile-layout.component";

const box = (text: string) => (
  <div style={{ padding: "var(--space-3)", outline: "1px dashed var(--line)" }}>{text}</div>
);

const meta = {
  title: "Profile/Layout",
  component: ProfileLayout,
  args: {
    label: "A profile",
    banner: <div style={{ height: "var(--profile-banner-page)", background: "var(--surface-raised)" }} />,
    face: <div style={{ width: "7rem", height: "7rem", borderRadius: "50%", background: "var(--line)" }} />,
    name: box("Name"),
    actions: box("Actions"),
    about: box("About"),
    accounts: box("Find me on"),
  },
  decorators: [(Story) => <div style={{ maxWidth: "var(--admin-width)" }}>{<Story />}</div>],
} satisfies Meta<typeof ProfileLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Where each piece goes. */
export const View: Story = {};
/** Edit mode's footer under a hairline. */
export const WithFoot: Story = { args: { foot: box("Cancel · Save") } };
