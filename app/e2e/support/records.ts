// Where a case's records go at one size: E2E_OUT/observations/<case>/<size>/ (a repeat's in
// E2E_OUT/repeat-<n>/), which a comparison
// and its report read.
import { join } from "node:path";
import type { TestInfo } from "@playwright/test";

/** The case id from a test's title: "F-stage-controls.3 the icon stays" → "F-stage-controls.3". */
export const caseOf = (info: TestInfo): string => info.title.split(" ")[0] ?? info.title;

/**
 * The folder a case's records go in, at the size it runs at. A repeat of it (--repeat-each) records in
 * repeat-<n>/ beside, so its runs can be compared with each other.
 */
export const recordDir = (info: TestInfo): string =>
  join(
    process.env.E2E_OUT ?? "test-results",
    info.repeatEachIndex ? `repeat-${info.repeatEachIndex}` : "",
    "observations",
    caseOf(info),
    info.project.name,
  );
