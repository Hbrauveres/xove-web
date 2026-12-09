// What the stylesheets define and nothing reads: a CSS module's class its components never use, and a
// token (a custom property or a custom media in tokens.css) no stylesheet, other token or code reads.
// The guard runs it; `npm run check:styles-unused` prints it.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize, relative, resolve } from "node:path";
import { blank, callSpans, stringSpans, withoutComments } from "./text-scan.ts";

export const STYLE_RULES = {
  unusedClass: "a CSS module's class no component reads",
  unusedToken: "a token in tokens.css nothing reads",
} as const;
export type StyleRule = keyof typeof STYLE_RULES;
export type StyleFinding = { rule: StyleRule; file: string; line: number; name: string };

const TOKENS = "shared/styles/tokens.css";
/** A class in a selector: a dot, then a name that doesn't start with a digit; `:global(…)` left out. */
const CLASS = /\.(-?[_a-zA-Z][\w-]*)/g;
const lineOf = (text: string, at: number) => text.slice(0, at).split("\n").length;

/** The classes a module defines, each with the line it first appears on. */
function classesOf(css: string) {
  const noComments = withoutComments(css);
  const noStrings = blank(noComments, stringSpans(noComments, "\"'"));
  const noUrls = blank(noStrings, callSpans(noStrings, "url"));
  const clean = blank(noUrls, callSpans(noUrls, ":global")).replace(/\{[^{}]*\}/g, (block) =>
    block.replace(/[^\n]/g, " "),
  );
  const classes = new Map<string, number>();
  for (const m of clean.matchAll(CLASS)) if (!classes.has(m[1] ?? "")) classes.set(m[1] ?? "", lineOf(clean, m.index));
  return classes;
}

/**
 * A name in the code and how it's used: `.name` or `["name"]` read one class; anything else (a computed
 * key, the name handed on whole) reads them all.
 */
const USE = /(?<![.\w$])([A-Za-z_$][\w$]*)(?:\s*\.\s*([\w$]+)|\s*\[\s*["'`]([^"'`]+)["'`]\s*\])?/g;
/**
 * What one importer reads of a module: the names it reads, or "all" when it reads by a computed key or
 * hands the module on whole (to a helper that picks the classes).
 */
function readsOf(importer: string, local: string): Set<string> | "all" {
  const code = importer.replace(/^import\s.*$/gm, "");
  const names = new Set<string>();
  for (const m of code.matchAll(USE)) {
    if (m[1] !== local) continue;
    const name = m[2] ?? m[3];
    if (name === undefined) return "all";
    names.add(name);
  }
  return names;
}

/** `composes: a b;` or `composes: a from "./other.module.css";`: those classes are read, there or in that module. */
/** Every `composes:` value in a stylesheet, up to its `;`. */
function composesIn(css: string): string[] {
  const values: string[] = [];
  for (let at = css.indexOf("composes:"); at >= 0; at = css.indexOf("composes:", at + 1)) {
    const end = css.indexOf(";", at);
    if (end >= 0) values.push(css.slice(at + "composes:".length, end));
  }
  return values;
}

/** One `composes`: its classes, and the module they come from (its path, or none for the same module). */
function composed(value: string): { names: string[]; from: string | null } {
  const [names = "", from] = value.split(" from ");
  return { names: names.trim().split(" ").filter(Boolean), from: from ? from.trim().slice(1, -1) : null };
}

function unusedClasses(files: Map<string, string>): StyleFinding[] {
  const reads = new Map<string, Set<string> | "all">();
  for (const [file, code] of files) {
    if (!/\.tsx?$/.test(file)) continue;
    for (const m of code.matchAll(/import\s+(?:\*\s+as\s+)?(\w+)\s+from\s+["']([^"']+\.module\.css)["']/g)) {
      const module = normalize(join(dirname(file), m[2] ?? ""));
      const before = reads.get(module) ?? new Set<string>();
      const now = readsOf(code, m[1] ?? "");
      reads.set(module, before === "all" || now === "all" ? "all" : new Set([...before, ...now]));
    }
  }
  for (const [file, css] of files) {
    if (!file.endsWith(".module.css")) continue;
    for (const value of composesIn(css)) {
      const { names, from } = composed(value);
      const module = from ? normalize(join(dirname(file), from)) : file;
      const before = reads.get(module) ?? new Set<string>();
      if (before !== "all") reads.set(module, new Set([...before, ...names]));
    }
  }
  return [...files].flatMap(([file, css]) => {
    if (!file.endsWith(".module.css")) return [];
    const read = reads.get(file) ?? new Set<string>();
    if (read === "all") return [];
    return [...classesOf(css)]
      .filter(([name]) => !read.has(name))
      .map(([name, line]) => ({ rule: "unusedClass" as const, file, line, name }));
  });
}

function unusedTokens(files: Map<string, string>): StyleFinding[] {
  const tokens = files.get(TOKENS);
  if (tokens === undefined) return [];
  const clean = withoutComments(tokens);
  const defined = [...clean.matchAll(/(?:^|[;{\s])(--[\w-]+)\s*:|@custom-media\s+(--[\w-]+)/g)].map((m) => ({
    name: m[1] ?? m[2] ?? "",
    line: lineOf(clean, m.index),
  }));
  // Where a token can be read: every other file, and tokens.css with its definitions taken out.
  const readers = [
    ...[...files].filter(([f]) => f !== TOKENS).map(([, text]) => text),
    clean.replace(/(?<![\w-])(--[\w-]+)\s*:/g, ":").replace(/@custom-media\s+--[\w-]+/g, ""),
  ].join("\n");
  const read = new Set(readers.match(/--[\w-]+/g));
  return defined
    .filter(({ name }) => !read.has(name))
    .map(({ name, line }) => ({ rule: "unusedToken" as const, file: TOKENS, line, name }));
}

/** Every unused class and token in a set of files (paths relative to src → their text). */
export function unusedStyles(files: Map<string, string>): StyleFinding[] {
  return [...unusedClasses(files), ...unusedTokens(files)];
}

const walk = (p: string): string[] =>
  statSync(p).isDirectory() ? readdirSync(p).flatMap((n) => walk(join(p, n))) : [p];

/** The findings under `src`: its stylesheets and code. */
export function checkUnusedStyles(src: string): StyleFinding[] {
  if (!existsSync(src)) return [];
  const files = new Map(
    walk(src)
      .filter((f) => /\.(css|tsx?)$/.test(f))
      .map((f) => [relative(src, f), readFileSync(f, "utf8")] as const),
  );
  return unusedStyles(files);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const findings = checkUnusedStyles(resolve("src"));
  for (const [rule, what] of Object.entries(STYLE_RULES)) {
    const list = findings.filter((f) => f.rule === rule);
    if (!list.length) continue;
    console.log(`\n${what}: ${list.length}`);
    for (const f of list) console.log(`  src/${f.file}:${f.line}  ${f.name}`);
  }
  console.log(`\n${findings.length ? findings.length + " findings" : "No findings"} under src.`);
}
