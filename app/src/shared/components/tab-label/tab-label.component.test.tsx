import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { TabLabel } from "./tab-label.component";

it("says its words, then its count apart from them", () => {
  const { container } = render(<TabLabel tab={{ key: "people", label: "People", count: 12 }} iconSize={20} />);
  expect(container).toHaveTextContent("People 12");
});
