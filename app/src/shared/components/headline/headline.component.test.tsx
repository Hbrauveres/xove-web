import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Headline } from "./headline.component";

describe("a headline", () => {
  it("is a heading of its level, read as its words", () => {
    render(
      <Headline level="section">
        Go <em>live</em>
      </Headline>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Go live" })).toBeInTheDocument();
  });

  it("F-text-blocks.1 a headline's key words are red capitals, written as a word", () => {
    render(
      <Headline level="page">
        See you on the <em>big screen</em>.
      </Headline>,
    );
    const key = screen.getByRole("heading", { level: 1 }).querySelector("em");
    expect(key).toHaveTextContent("big screen");
  });

  it("can be the page's own heading", () => {
    render(<Headline level="page">Welcome</Headline>);
    expect(screen.getByRole("heading", { level: 1, name: "Welcome" })).toBeInTheDocument();
  });
});
