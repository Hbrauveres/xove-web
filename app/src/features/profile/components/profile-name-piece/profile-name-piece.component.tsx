import { ProfileNameField } from "../profile-name-field";
import { ProfilePiece } from "../profile-piece";
import type { ProfileNamePieceProps } from "./types/profile-name-piece.types";

/** My name, edited where it is: its field with the name's rules, the ✓ and × at its end. */
export function ProfileNamePiece({ mine, shown, edit }: ProfileNamePieceProps) {
  return (
    <ProfilePiece
      label="your name"
      view={shown}
      field={<ProfileNameField mine={mine} name={edit.text} onName={edit.setText} />}
      open={edit.open === "name"}
      place="end"
      canSave={edit.canSave}
      error={edit.error}
      onOpen={() => edit.edit("name")}
      onSave={() => void edit.save()}
      onCancel={edit.cancel}
    />
  );
}
