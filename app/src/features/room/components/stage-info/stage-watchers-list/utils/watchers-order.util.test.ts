import { expect, it } from "vitest";
import { watchersOrder } from "./watchers-order.util";

const person = (id: string, name: string) => ({ id, name, hue: 0, online: true });

it("puts me first, the others in the room's order", () => {
  const order = watchersOrder([person("A", "Ana"), person("ME", "Veres"), person("R", "Rafa")], "ME");

  expect(order.map((p) => p.name)).toEqual(["Veres", "Ana", "Rafa"]);
});
