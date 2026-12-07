import { act, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { onFakeClock } from "@testing/factories/clock.factory";
import { aSharer } from "../../../../../testing/factories/sharer.factory";
import { PeopleLiveLine } from "./people-live-line.component";

afterEach(() => vi.useRealTimers());

it("says what they share and for how long, ticking", () => {
  onFakeClock(10_000);
  const { container } = render(<PeopleLiveLine sharer={aSharer({ kinds: ["screen"], since: 5_000 })} />);
  expect(container).toHaveTextContent("Screen · 0:05");
  act(() => vi.advanceTimersByTime(60_000));
  expect(container).toHaveTextContent("Screen · 1:05");
});
