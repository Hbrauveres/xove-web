import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AmbilightPrefs } from "@services/preferences-service";
import { userEvent, within } from "storybook/test";
import { HeaderMySwitches } from "./header-my-switches.component";

const meta = {
  title: "Room/Header my switches",
  component: HeaderMySwitches,
  args: {
    isAdmin: true,
    ambilight: { on: true, brightness: 0.9 } as AmbilightPrefs | undefined,
    onAmbilightChange: (() => undefined) as ((prefs: AmbilightPrefs) => void) | undefined,
  },
  decorators: [(Story) => <div style={{ width: 260 }}>{Story()}</div>],
} satisfies Meta<typeof HeaderMySwitches>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Admin: Story = {};
/** The Admin view switched on (kept in this browser). */
export const AdminViewOn: Story = {
  play: async ({ canvasElement }) => {
    const view = within(canvasElement).getByRole("switch", { name: "Admin view" });
    if (view.getAttribute("aria-checked") !== "true") await userEvent.click(view);
  },
};
export const Member: Story = { args: { isAdmin: false } };
export const AdminOnAScreenAlone: Story = { args: { ambilight: undefined, onAmbilightChange: undefined } };
