import { Field } from "@shared/components/field";
import { ABOUT_MAX } from "../../constants/profile-rules.constants";
import { ABOUT_EMPTY } from "../../constants/profile-words.constants";
import { aboutProblem, seenLength } from "../../utils/name-check.util";
import { ProfileEmptyBox } from "../profile-empty-box";
import { ProfilePiece } from "../profile-piece";
import type { ProfileAboutPieceProps } from "./types/profile-about-piece.types";

/** My About, edited where it is, the ✓ and × beside its count under the box; with none yet, a box to fill. */
export function ProfileAboutPiece({ shown, edit }: ProfileAboutPieceProps) {
  const open = edit.open === "about";
  if (!shown && !open) return <ProfileEmptyBox {...ABOUT_EMPTY} onAdd={() => edit.edit("about")} />;
  const wrong = aboutProblem(edit.text);
  return (
    <ProfilePiece
      label="About"
      view={shown}
      field={(acts) => (
        <Field
          label="About you"
          rows={3}
          value={edit.text}
          onChange={edit.setText}
          limit={ABOUT_MAX}
          count={seenLength(edit.text)}
          note={wrong}
          invalid={!!wrong}
          action={acts}
        />
      )}
      open={open}
      canSave={edit.canSave}
      error={edit.error}
      onOpen={() => edit.edit("about")}
      onSave={() => void edit.save()}
      onCancel={edit.cancel}
    />
  );
}
