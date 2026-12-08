import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { PageShell } from "./page-shell.component";

it("is the page's main region, its column named by its heading", () => {
  render(
    <PageShell variant="form" labelledBy="title">
      <h1 id="title">You need access</h1>
    </PageShell>,
  );
  expect(screen.getByRole("main")).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "You need access" })).toBeInTheDocument();
});

it("holds a message without a column, passing its own props on", () => {
  render(<PageShell variant="message">Loading…</PageShell>);
  expect(screen.getByRole("status")).toHaveTextContent("Loading…");
  expect(screen.queryByRole("region")).toBeNull();
});

it("puts a wide page's bar above its main region, the bar the page's banner: admin", () => {
  render(
    <PageShell variant="wide" bar={<header>admin</header>}>
      <h2>Waiting for access</h2>
    </PageShell>,
  );
  expect(screen.getByRole("banner")).toHaveTextContent("admin");
  expect(screen.getByRole("main")).toHaveTextContent("Waiting for access");
  expect(screen.getByRole("main")).not.toHaveTextContent("admin");
});
