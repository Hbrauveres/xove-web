import { describe, expect, it } from "vitest";
import type { TestInfo } from "@playwright/test";
import { recordDir } from "./records.ts";

const info = (repeatEachIndex: number) =>
  ({ title: "F-x.1 a case", project: { name: "desktop-1080" }, repeatEachIndex }) as unknown as TestInfo;

describe("recordDir", () => {
  it("keeps each repeat's records apart, so runs of the same case can be compared", () => {
    process.env.E2E_OUT = "out";
    expect(recordDir(info(0))).toBe("out/observations/F-x.1/desktop-1080");
    expect(recordDir(info(1))).toBe("out/repeat-1/observations/F-x.1/desktop-1080");
    delete process.env.E2E_OUT;
  });
});
