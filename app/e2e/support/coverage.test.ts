import { SourceMapGenerator } from "source-map-js";
import { describe, expect, it } from "vitest";
import { appFile, filesRan, type ScriptCoverage } from "./coverage.ts";

// A bundle of three of the app's functions and one package's, each line from its own file.
const BUNDLE = ["var top = 1;", "function a() {}", "function b() {}", "function c() {}", "function lib() {}"].join(
  "\n",
);
const SOURCES = [
  "../../../src/top.ts",
  "../../../src/a.ts",
  "../../../src/b.ts",
  "../../../src/c.ts",
  "../../../node_modules/lib/index.js",
];

function bundleMap() {
  const map = new SourceMapGenerator({ file: "index.js" });
  SOURCES.forEach((source, i) =>
    map.addMapping({ generated: { line: i + 1, column: 0 }, original: { line: 1, column: 0 }, source }),
  );
  return JSON.parse(map.toString());
}

/** The offset where line `n` (1-based) of the bundle starts. */
const lineAt = (n: number) =>
  BUNDLE.split("\n")
    .slice(0, n - 1)
    .join("\n").length + (n > 1 ? 1 : 0);

/** Coverage of the bundle where the functions on `lines` ran once, the others not; the top level always. */
function coverage(lines: number[]): ScriptCoverage {
  const fn = (line: number, count: number) => ({
    functionName: `f${line}`,
    ranges: [{ startOffset: lineAt(line), endOffset: lineAt(line) + 15, count }],
  });
  return {
    url: "http://localhost:5199/assets/index.js",
    source: BUNDLE,
    functions: [
      { functionName: "", ranges: [{ startOffset: 0, endOffset: BUNDLE.length, count: 1 }] },
      ...[2, 3, 4, 5].map((line) => fn(line, lines.includes(line) ? 1 : 0)),
    ],
  };
}

describe("the app's files a case ran", () => {
  it("names the files whose functions ran, through the source map, and not the bundle's top level", async () => {
    const files = await filesRan([coverage([2, 4])], async () => bundleMap());
    expect(files).toEqual(["src/a.ts", "src/c.ts"]);
  });

  it("leaves out the packages' code", async () => {
    expect(await filesRan([coverage([5])], async () => bundleMap())).toEqual([]);
  });

  it("names a script served as itself, with no map, by its address", async () => {
    const own: ScriptCoverage = {
      url: "http://localhost:5199/src/features/x/x.component.tsx?t=1",
      source: "function x() {}",
      functions: [{ functionName: "x", ranges: [{ startOffset: 1, endOffset: 10, count: 2 }] }],
    };
    expect(await filesRan([own], async () => undefined)).toEqual(["src/features/x/x.component.tsx"]);
  });

  it("reads an app file from a source path", () => {
    expect(appFile("../../../src/shared/a.ts")).toBe("src/shared/a.ts");
    expect(appFile("src/shared/a.ts")).toBe("src/shared/a.ts");
    expect(appFile("../../harness/main.tsx")).toBeUndefined();
    expect(appFile("../../../node_modules/x/src/y.js")).toBeUndefined();
  });
});
