// Which of the app's source files a case ran: Chromium's coverage of each script's functions, read
// back to the sources through the build's source maps. A file counts when at least one of its
// functions ran; a bundle's top level runs for every case, so it never counts. scripts/e2e keeps
// these per case, and a change then runs the cases that ran what it changed.
import { SourceMapConsumer, type RawSourceMap } from "source-map-js";

/** What a case records when its coverage couldn't be read: it may have run any of the app's files. */
export const UNKNOWN = "*";

/** One script's coverage, as Playwright's page.coverage gives it. */
export interface ScriptCoverage {
  url: string;
  source?: string;
  functions: { functionName: string; ranges: { startOffset: number; endOffset: number; count: number }[] }[];
}

/** Where a script's code came from: its source map, or nothing (a script with none). */
export type MapFor = (url: string) => Promise<RawSourceMap | undefined>;

/** The app's file a source path names ("../../../src/a/b.ts" → "src/a/b.ts"); undefined if not the app's. */
export function appFile(source: string): string | undefined {
  if (source.includes("node_modules")) return undefined;
  const at = source.startsWith("src/") ? 0 : source.indexOf("/src/") + 1;
  return at > 0 || source.startsWith("src/") ? source.slice(at) : undefined;
}

/** Each line's first offset in `text`, to turn an offset into a line and a column. */
function lineStarts(text: string): number[] {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1);
  return starts;
}

/** The 1-based line and 0-based column of `offset`. */
function position(starts: number[], offset: number): { line: number; column: number } {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if ((starts[mid] ?? 0) <= offset) low = mid;
    else high = mid - 1;
  }
  return { line: low + 1, column: offset - (starts[low] ?? 0) };
}

/** The app's source files whose functions ran, sorted. */
export async function filesRan(scripts: ScriptCoverage[], mapFor: MapFor): Promise<string[]> {
  const files = new Set<string>();
  for (const script of scripts) {
    const ran = script.functions.filter((f) => (f.ranges[0]?.count ?? 0) > 0 && (f.ranges[0]?.startOffset ?? 0) > 0);
    if (!ran.length || !script.source) continue;
    const map = await mapFor(script.url);
    if (!map) {
      // No map: a script served as itself (the development server), named by its address.
      const own = appFile(new URL(script.url).pathname.slice(1));
      if (own) files.add(own);
      continue;
    }
    const consumer = new SourceMapConsumer(map);
    const starts = lineStarts(script.source);
    for (const f of ran) {
      const { source } = consumer.originalPositionFor(position(starts, f.ranges[0]?.startOffset ?? 0));
      const own = source ? appFile(source) : undefined;
      if (own) files.add(own);
    }
  }
  return [...files].sort();
}
