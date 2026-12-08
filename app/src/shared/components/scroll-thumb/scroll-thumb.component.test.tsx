import { act, fireEvent, render } from "@testing-library/react";
import { useRef } from "react";
import { expect, it } from "vitest";
import { ScrollThumb } from "./scroll-thumb.component";

/** A box that scrolls, with its measures set by the test. */
function Box() {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  return (
    <div>
      <div ref={scroller} data-testid="box">
        <div ref={content} />
      </div>
      <ScrollThumb scroller={scroller} content={content} />
    </div>
  );
}

const measure = (box: HTMLElement, client: number, scroll: number) =>
  Object.defineProperties(box, {
    clientHeight: { value: client, configurable: true },
    scrollHeight: { value: scroll, configurable: true },
  });

const thumbIn = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-scroll-thumb]")!;

function scrolledBox(client: number, scroll: number) {
  const view = render(<Box />);
  const box = view.getByTestId("box");
  measure(box, client, scroll);
  act(() => {
    fireEvent.scroll(box);
  });
  return { box, thumb: thumbIn(view.container) };
}

it("draws nothing when everything fits", () => {
  const { thumb } = scrolledBox(800, 800);
  expect(thumb.hidden).toBe(true);
});

it("draws the bar clear of the box's corners and moves it as the box scrolls", () => {
  const { box, thumb } = scrolledBox(1000, 2000);
  expect(thumb.hidden).toBe(false);
  expect(thumb.style.height).toBe("484px");
  expect(thumb.style.transform).toBe("translateY(16px)");
  box.scrollTop = 1000;
  act(() => {
    fireEvent.scroll(box);
  });
  expect(thumb.style.transform).toBe("translateY(500px)");
});

it("lights up while the box's holder is pointed at", () => {
  const { box, thumb } = scrolledBox(1000, 2000);
  const holder = box.parentElement!;
  expect(thumb.dataset.lit).toBeUndefined();
  act(() => {
    holder.dispatchEvent(new Event("pointerenter"));
  });
  expect(thumb.dataset.lit).toBe("true");
  act(() => {
    holder.dispatchEvent(new Event("pointerleave"));
  });
  expect(thumb.dataset.lit).toBeUndefined();
});

it("scrolls the box in step with the dragged bar, and stays lit while dragged", () => {
  const { box, thumb } = scrolledBox(1000, 2000);
  act(() => {
    fireEvent.pointerDown(thumb, { button: 0, clientY: 100, pointerId: 1 });
  });
  expect(thumb.dataset.lit).toBe("true");
  act(() => {
    thumb.dispatchEvent(Object.assign(new Event("pointermove"), { clientY: 342 }));
  });
  expect(box.scrollTop).toBeCloseTo(500, 0);
  act(() => {
    thumb.dispatchEvent(new Event("pointerup"));
  });
  expect(thumb.dataset.lit).toBeUndefined();
});

it("over the window, marks the page so its own scrollbar is hidden", () => {
  const content = { current: document.createElement("div") };
  const view = render(<ScrollThumb page content={content} />);
  expect(thumbIn(view.container).dataset.scrollThumb).toBe("page");
});
