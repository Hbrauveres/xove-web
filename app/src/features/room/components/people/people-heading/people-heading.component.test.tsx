import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PeopleHeading } from "./people-heading.component";

describe("a section's heading in the drawer", () => {
  it("names the section, its count read with it", () => {
    render(<PeopleHeading count={2}>On screen</PeopleHeading>);
    expect(screen.getByRole("heading", { name: "On screen 2" })).toBeInTheDocument();
  });

  it("can stand without a count", () => {
    render(<PeopleHeading>Seats</PeopleHeading>);
    expect(screen.getByRole("heading", { name: "Seats" })).toBeInTheDocument();
  });
});
