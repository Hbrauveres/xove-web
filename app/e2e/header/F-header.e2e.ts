import { expect, test } from "../support/fixtures.ts";
import { blinks, drift } from "../support/frames.ts";
import { openScene, wakeStage } from "../support/open.ts";
import { observe } from "../support/observe.ts";
import { boxOf, centreX, centreY, inside, windowBox } from "../support/geometry.ts";
import { computed, LOOK, pxOf, SIZE } from "../support/looks.ts";
import { focusedName, pointAt, pointAway } from "../support/pointer.ts";
import { onTop } from "../support/screen.ts";
import { stageOf } from "../support/stage.ts";
import {
  activityList,
  everyoneStops,
  headerOf,
  marinaGoesLive,
  myMenu,
  openFrom,
  peoplePanel,
  rolledUp,
  styleOf,
} from "./header.ts";

test("F-header.1 the bar: the wordmark left, search in the middle; the bell, people and me at the right", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const h = headerOf(page);
  const parts = { wordmark: h.wordmark, search: h.search, bell: h.bell, people: h.people, me: h.me };
  const seen = await observe(page, info, parts, () => pointAway(page));
  for (const el of Object.values(parts)) {
    await expect.soft(el).toBeVisible();
    expect.soft(inside(await boxOf(el), windowBox(page))).toBe(true);
  }
  const [w, s, b, pe, me] = await Promise.all(Object.values(parts).map(boxOf));
  const { width } = windowBox(page);
  // The wordmark at the left, the search in the true middle, the buttons at the right in that order.
  expect.soft(centreX(w!)).toBeLessThan(width / 3);
  // The visible field (the magnifier and the input) sits in the true middle.
  const field = await boxOf(h.search.locator(".."));
  expect.soft(Math.abs(centreX(field) - width / 2)).toBeLessThan(2);
  expect.soft(b!.x).toBeGreaterThan(field.x + field.width);
  expect.soft(centreX(b!)).toBeGreaterThan(centreX(s!));
  expect.soft(centreX(pe!)).toBeGreaterThan(centreX(b!));
  expect.soft(centreX(me!)).toBeGreaterThan(centreX(pe!));
  for (const m of [s!, b!, pe!, me!]) expect.soft(Math.abs(centreY(m) - centreY(w!))).toBeLessThan(2);
  // At the top of the room, above the stage.
  const bar = await boxOf(h.bar);
  const stage = await boxOf(stageOf(page));
  expect.soft(bar.y).toBeLessThan(1);
  expect.soft(bar.y + bar.height).toBeLessThanOrEqual(stage.y + 1);
  for (const n of Object.keys(parts)) expect.soft(blinks(seen.frames, n)).toEqual([]);
});

test("F-header.2 the bar is see-through and nothing covers its buttons", async ({ page }, info) => {
  await openScene(page, "s=live");
  const h = headerOf(page);
  await observe(page, info, { bar: h.bar, bell: h.bell, people: h.people, me: h.me }, () => pointAway(page));
  expect.soft(await styleOf(h.bar, "background-color")).toBe(await computed(page, "background-color", LOOK.clear));
  for (const el of [h.bell, h.people, h.me]) expect.soft(await onTop(el)).toBe(true);
});

test("F-header.3 the stage's controls waking doesn't move the bar", async ({ page }, info) => {
  await openScene(page, "s=live");
  const h = headerOf(page);
  const seen = await observe(page, info, { wordmark: h.wordmark, bell: h.bell, people: h.people, me: h.me }, () =>
    wakeStage(page),
  );
  for (const n of ["wordmark", "bell", "people", "me"]) {
    expect.soft(drift(seen.frames, n)).toBeLessThan(1);
    expect.soft(blinks(seen.frames, n)).toEqual([]);
  }
});

test("F-header.4 Tab goes search, bell, people, me, each with the red ring; the wordmark isn't a stop", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const h = headerOf(page);
  const order: string[] = [];
  const rings: string[] = [];
  await observe(page, info, { search: h.search, bell: h.bell, people: h.people, me: h.me }, async () => {
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      order.push(await focusedName(page));
      rings.push(
        await page.evaluate(() => {
          const s = getComputedStyle(document.activeElement!);
          return `${s.outlineStyle} ${s.outlineColor}`;
        }),
      );
    }
  });
  expect.soft(order[0]).toBe("Find someone by name or code");
  expect.soft(order[1]).toMatch(/^Activity: /);
  expect.soft(order[2]).toBe("4 people here");
  expect.soft(order[3]).toBe("Henrique: account, connected");
  const red = await computed(page, "color", LOOK.accent);
  // The buttons ring red; the field shows its own focus.
  for (const r of rings.slice(1)) expect.soft(r).toBe(`solid ${red}`);
});

test("F-header.5 each panel opens 8 px under its button, inside the window, over the stage", async ({ page }, info) => {
  await openScene(page, "s=live");
  const h = headerOf(page);
  for (const [button, panel] of [
    [h.bell, activityList(page)],
    [h.people, peoplePanel(page)],
    [h.me, myMenu(page)],
  ] as const) {
    const seen = await observe(page, info, { button, panel }, () => openFrom(button, panel));
    const b = await boxOf(button);
    const p = await boxOf(panel);
    expect.soft(Math.abs(p.y - (b.y + b.height) - (await pxOf(page, SIZE.dropdownGap)))).toBeLessThan(1.5);
    expect.soft(inside(p, windowBox(page))).toBe(true);
    expect.soft(await onTop(panel)).toBe(true);
    await expect.soft(button).toHaveAttribute("aria-expanded", "true");
    expect.soft(drift(seen.frames, "button")).toBeLessThan(1);
    expect.soft(blinks(seen.frames, "button")).toEqual([]);
    await page.keyboard.press("Escape");
    await rolledUp(panel);
  }
});

test("F-header.6 one panel at a time: opening another closes the one open", async ({ page }, info) => {
  await openScene(page, "s=live");
  const h = headerOf(page);
  await openFrom(h.bell, activityList(page));
  const seen = await observe(page, info, { bell: h.bell, people: h.people }, async () => {
    await openFrom(h.people, peoplePanel(page));
  });
  await expect.soft(peoplePanel(page)).toBeVisible();
  await expect.soft(activityList(page)).toHaveCount(0);
  await expect.soft(h.bell).toHaveAttribute("aria-expanded", "false");
  await openFrom(h.me, myMenu(page));
  await expect.soft(myMenu(page)).toBeVisible();
  await expect.soft(peoplePanel(page)).toHaveCount(0);
  await expect.soft(page.getByRole("dialog")).toHaveCount(1);
  expect.soft(drift(seen.frames, "people")).toBeLessThan(1);
});

test("F-header.7 Escape closes a panel and gives the focus back to its button; a press outside closes it", async ({
  page,
}, info) => {
  await openScene(page, "s=live");
  const h = headerOf(page);
  await openFrom(h.people, peoplePanel(page));
  await observe(page, info, { people: h.people, panel: peoplePanel(page) }, async () => {
    await page.keyboard.press("Escape");
    await rolledUp(peoplePanel(page));
  });
  await expect.soft(peoplePanel(page)).toHaveCount(0);
  await expect.soft(h.people).toBeFocused();
  await expect.soft(h.people).toHaveAccessibleName("4 people here");
  await openFrom(h.me, myMenu(page));
  const stage = await boxOf(stageOf(page));
  await page.mouse.click(centreX(stage), centreY(stage));
  await rolledUp(myMenu(page));
  await expect.soft(myMenu(page)).toHaveCount(0);
  await expect.soft(h.me).toHaveAttribute("aria-expanded", "false");
});

test("F-header.8 what the pointer is on stays put while the room's news changes the bar", async ({ page }, info) => {
  for (const name of ["bell", "people", "me"] as const) {
    await openScene(page, "s=live");
    const parts = headerOf(page);
    await pointAt(page, parts[name]);
    const seen = await observe(page, info, { bell: parts.bell, people: parts.people, me: parts.me }, async () => {
      await everyoneStops(page);
      await marinaGoesLive(page);
    });
    for (const part of ["bell", "people", "me"])
      expect.soft(drift(seen.frames, part), `${name}: ${part}`).toBeLessThan(1);
  }
});

test("F-header.9 on a screen alone: the same bar without people, and Enter room before the bell", async ({
  page,
}, info) => {
  await openScene(page, "page=admin");
  const h = headerOf(page);
  const enter = h.bar.getByRole("link", { name: "Enter room" });
  const parts = { wordmark: h.wordmark, search: h.search, enter, bell: h.bell, me: h.me };
  await observe(page, info, parts, () => pointAway(page));
  for (const el of Object.values(parts)) await expect.soft(el).toBeVisible();
  await expect.soft(h.people).toHaveCount(0);
  await expect.soft(h.bar.getByRole("button", { name: "Back" })).toHaveCount(0);
  // A soft pill, not underlined though it's a link.
  await expect.soft(enter).toHaveCSS("text-decoration-line", "none");
  const [w, s, e, b, me] = await Promise.all(Object.values(parts).map(boxOf));
  const { width } = windowBox(page);
  expect.soft(centreX(w!)).toBeLessThan(width / 3);
  expect.soft(Math.abs(centreX(await boxOf(h.search.locator(".."))) - width / 2)).toBeLessThan(2);
  expect.soft(centreX(e!)).toBeGreaterThan(centreX(s!));
  expect.soft(centreX(b!)).toBeGreaterThan(centreX(e!));
  expect.soft(centreX(me!)).toBeGreaterThan(centreX(b!));
  await enter.click();
  await expect.soft(page.getByRole("banner").getByRole("button", { name: /people? here$/ })).toBeVisible();
});
