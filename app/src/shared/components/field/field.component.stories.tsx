import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field } from "./field.component";

const meta: Meta = {
  title: "Shared/Field",
  component: Field,
  decorators: [
    (Story) => (
      <div
        style={{
          width: "var(--card-width)",
          padding: "var(--space-6)",
          background: "var(--ground)",
          color: "var(--text)",
        }}
      >
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj;

const message = (value: string) => (
  <Field
    label="Message"
    hint="(optional)"
    value={value}
    onChange={() => undefined}
    maxLength={500}
    rows={3}
    placeholder="Hey, it's me from…"
  />
);

export const Empty: Story = { render: () => message("") };
export const Written: Story = { render: () => message("Hey, it's Marina from the Friday games.") };
/** One line, with what it takes under it. */
export const OneLine: Story = {
  render: () => (
    <Field
      lines="one"
      label="Name"
      value="Veres"
      onChange={() => undefined}
      limit={32}
      count={5}
      note="Anyone can use any name. 3 changes every 30 minutes."
    />
  ),
};
/** One line, with what's wrong. */
export const Wrong: Story = {
  render: () => (
    <Field
      lines="one"
      label="Name"
      value="V"
      onChange={() => undefined}
      limit={32}
      count={1}
      note="A name needs 2 to 32 characters."
      invalid
    />
  ),
};
