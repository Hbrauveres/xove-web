import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PeopleSeats } from "./people-seats.component";

describe("the seats in the drawer", () => {
  it("says how many are taken of how many, as a meter and as 7/20", () => {
    render(<PeopleSeats seats={{ total: 20, taken: 7, waiting: 0 }} />);
    expect(screen.getByRole("heading", { name: "Seats" })).toBeInTheDocument();
    const meter = screen.getByRole("meter", { name: "Seats taken" });
    expect(meter).toHaveAttribute("aria-valuenow", "7");
    expect(meter).toHaveAttribute("aria-valuemax", "20");
    expect(meter).toHaveAttribute("aria-valuetext", "7 of 20 seats taken");
    expect(screen.getByText("/20", { exact: false })).toHaveTextContent("7/20");
  });

  it("fills the line no further than full, however the numbers come", () => {
    render(<PeopleSeats seats={{ total: 20, taken: 23, waiting: 3 }} />);
    expect(screen.getByRole("meter", { name: "Seats taken" }).style.getPropertyValue("--taken")).toBe("1");
  });
});
