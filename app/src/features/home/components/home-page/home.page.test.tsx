import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { HomePage } from "./home.page";

function landing() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe("HomePage", () => {
  it("says what Xovê is: invite only, an easy live, only on Xovê", () => {
    landing();
    expect(screen.getByText("Invite only")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("An easy live,only on");
    expect(screen.getByText("Got an invite? Start streaming now!")).toBeInTheDocument();
  });

  it("leads Join now to Create your account, and Sign in to Sign in", () => {
    landing();
    const joins = screen.getAllByRole("link", { name: /Join now/ });
    expect(joins).toHaveLength(2);
    for (const join of joins) expect(join).toHaveAttribute("href", "/create-account");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-in");
  });

  it("reads its headline as words, the mark named once (its glow copy hidden), with the room under it", () => {
    landing();
    expect(screen.getByRole("heading", { level: 1, name: /^An easy live,\s*only on\s*Xovê$/ })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Xovê's room" })).toBeInTheDocument();
  });
});
