import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it } from "vitest";
import { Field } from "./field.component";

function Message() {
  const [value, setValue] = useState("");
  return <Field label="Message" hint="(optional)" value={value} onChange={setValue} maxLength={10} />;
}

it("is a box named by its label, counting toward its limit as you type", async () => {
  render(<Message />);
  const box = screen.getByRole("textbox", { name: "Message (optional)" });
  expect(screen.getByText("0/10")).toBeInTheDocument();
  await userEvent.setup().type(box, "Hey");
  expect(box).toHaveValue("Hey");
  expect(screen.getByText("3/10")).toBeInTheDocument();
});

it("has no counter without a limit, and holds its action", () => {
  render(<Field label="Note" value="" onChange={() => {}} action={<button>Send</button>} />);
  expect(screen.queryByText(/(?<!\d)\d+\/\d+/)).toBeNull();
  expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
});

it("is one line when asked, counting what it's told and saying what's wrong under it", () => {
  render(
    <Field lines="one" label="Name" value="Ana 👩‍💻" onChange={() => {}} limit={32} count={5} note="Too long" invalid />,
  );
  const box = screen.getByRole("textbox", { name: "Name" });

  expect(box.tagName).toBe("INPUT");
  expect(box).toHaveAttribute("aria-invalid", "true");
  expect(box).toHaveAccessibleDescription("Too long");
  expect(screen.getByText("5/32")).toBeInTheDocument();
});
