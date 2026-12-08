import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { LayerScroll } from "./layer-scroll.component";

it("holds the bar and the screen in one scrolling box, with Xovê's scrollbar beside it", () => {
  const { container } = render(
    <LayerScroll headingId="h" title="Marina" barTitle="User profile" onBack={() => {}}>
      <p>her profile</p>
    </LayerScroll>,
  );
  const box = container.firstElementChild!;

  expect(box).toContainElement(screen.getByRole("heading", { level: 2, name: "Marina" }));
  expect(box).toContainElement(screen.getByText("her profile"));
  expect(box.nextElementSibling).toHaveAttribute("data-scroll-thumb", "box");
});
