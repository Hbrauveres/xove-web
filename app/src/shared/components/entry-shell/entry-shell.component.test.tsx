import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { EntryShell } from "./entry-shell.component";

function shell(layout: "landing" | "card") {
  return render(
    <MemoryRouter>
      <EntryShell
        layout={layout}
        links={[{ label: "How it works" }, { label: "Sign in", to: "/sign-in", strong: true }]}
        join={{ label: "Join now", to: "/create-account" }}
      >
        <p>The page</p>
      </EntryShell>
    </MemoryRouter>,
  );
}

describe("EntryShell", () => {
  it("heads the page with the mark, its links and Join now, each leading to its page", () => {
    shell("landing");
    expect(screen.getByLabelText("Xovê")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-in");
    expect(screen.getByRole("link", { name: "Join now" })).toHaveAttribute("href", "/create-account");
    expect(screen.getByText("The page")).toBeInTheDocument();
  });

  it("shows words that lead nowhere yet as words, not links", () => {
    shell("landing");
    expect(screen.getByText("How it works").tagName).toBe("SPAN");
    expect(screen.queryByRole("link", { name: "How it works" })).toBeNull();
  });

  it("puts Privacy and Terms under a card's page only", () => {
    const { unmount } = shell("card");
    expect(screen.getByRole("contentinfo")).toHaveTextContent("PrivacyTerms");
    unmount();
    shell("landing");
    expect(screen.queryByRole("contentinfo")).toBeNull();
  });
});
