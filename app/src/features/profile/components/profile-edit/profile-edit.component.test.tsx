import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import type { ProfileDraft } from "../../types/my-profile.types";
import { ProfileEdit } from "./profile-edit.component";

const mine = { profile: aProfile({ name: "Veres" }), nameChangesLeft: 3, nextNameChangeAt: null };

function Edit({ onSave, error = null }: { onSave: () => void; error?: string | null }) {
  const [draft, setDraft] = useState<ProfileDraft>({ name: "Veres", about: "", accounts: [] });
  return (
    <ProfileEdit
      mine={mine}
      draft={draft}
      onDraft={setDraft}
      saving={false}
      error={error}
      onCancel={() => {}}
      onSave={onSave}
      onUpload={vi.fn()}
      onRemoveImage={vi.fn()}
    />
  );
}

it("turns each piece into its control, with the images' buttons", () => {
  render(<Edit onSave={() => {}} />);

  expect(screen.getByRole("heading", { level: 1, name: "Edit your profile" })).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Veres");
  expect(screen.getByRole("textbox", { name: "About you (optional)" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Change your banner" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Change your picture" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add an account" })).toBeInTheDocument();
});

it("won't save an About past 160 characters, and says so", async () => {
  const onSave = vi.fn();
  render(<Edit onSave={onSave} />);

  await userEvent.type(screen.getByRole("textbox", { name: "About you (optional)" }), "a".repeat(161));

  expect(screen.getByRole("textbox", { name: "About you (optional)" })).toHaveAccessibleDescription(
    "About holds up to 160 characters.",
  );
  expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
});

it("says the API's refusal over its footer", () => {
  render(<Edit onSave={() => {}} error="Couldn't save. Try again." />);

  expect(screen.getByText("Couldn't save. Try again.")).toBeInTheDocument();
});
