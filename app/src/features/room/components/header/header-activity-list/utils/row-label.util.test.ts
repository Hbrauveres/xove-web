import { expect, it } from "vitest";
import type { ActivityRow } from "../types/header-activity-list.types";
import { rowLabel } from "./row-label.util";

const row = (r: Partial<ActivityRow>): ActivityRow => ({
  text: "Ana started sharing",
  who: "Ana",
  what: "started sharing",
  kind: "screen",
  isStream: true,
  watchable: false,
  watched: false,
  opensProfile: false,
  ...r,
});

it("says what pressing the row does", () => {
  expect(rowLabel(row({ watchable: true, watched: true }), "2 min")).toBe("Ana started sharing: watching");
  expect(rowLabel(row({ watchable: true }), "2 min")).toBe("Ana started sharing, 2 min: watch");
  expect(rowLabel(row({ text: "Ana commented on your profile", opensProfile: true }), "now")).toBe(
    "Ana commented on your profile, now: open your profile",
  );
});
