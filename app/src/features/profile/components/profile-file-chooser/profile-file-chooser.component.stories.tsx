import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { fn } from "storybook/test";
import { Button } from "@shared/components/button";
import { ProfileFileChooser } from "./profile-file-chooser.component";

/** Hidden: a button opens it. */
function WithButton({ onChoose }: { onChoose: (file: File) => void }) {
  const chooser = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button onClick={() => chooser.current?.click()}>Change</Button>
      <ProfileFileChooser label="Choose a picture file" onChoose={onChoose} ref={chooser} />
    </>
  );
}

const meta: Meta<typeof WithButton> = {
  title: "Profile/File chooser",
  component: WithButton,
  args: { onChoose: fn() },
};

export default meta;
/** Opened from a button. */
export const FromAButton: StoryObj<typeof WithButton> = {};
