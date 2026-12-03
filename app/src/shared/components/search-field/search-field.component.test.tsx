import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { SearchField } from "./search-field.component";

function Field() {
  const [value, setValue] = useState("");
  return <SearchField value={value} onChange={setValue} placeholder="Find a name" variant="panel" />;
}

it("is named by what it finds, and has no × while empty", () => {
  render(<Field />);

  expect(screen.getByRole("searchbox", { name: "Find a name" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
});

it("empties with the ×, keeping the keyboard in the field", async () => {
  render(<Field />);
  const field = screen.getByRole("searchbox", { name: "Find a name" });

  await userEvent.type(field, "mar");
  await userEvent.click(screen.getByRole("button", { name: "Clear" }));

  expect(field).toHaveValue("");
  expect(field).toHaveFocus();
});

it("does what its holder says with the × instead, when told", async () => {
  const onClear = vi.fn();
  const onChange = vi.fn();
  render(<SearchField value="mar" onChange={onChange} onClear={onClear} placeholder="Find" variant="header" />);

  await userEvent.click(screen.getByRole("button", { name: "Clear" }));

  expect(onClear).toHaveBeenCalled();
  expect(onChange).not.toHaveBeenCalled();
});
