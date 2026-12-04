import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ProfileLayout } from "./profile-layout.component";

it("puts each piece in its place, named for whose it is, the foot only when given", () => {
  const { rerender } = render(
    <ProfileLayout label="Marina's profile" banner="B" face="F" name="N" about="A" accounts="C" />,
  );
  const page = screen.getByRole("article", { name: "Marina's profile" });

  expect(page).toHaveTextContent("BFNAC");
  rerender(<ProfileLayout label="Your profile" banner="B" face="F" name="N" about="A" accounts="C" foot="Save" />);
  expect(screen.getByRole("article", { name: "Your profile" })).toHaveTextContent("BFNACSave");
});
