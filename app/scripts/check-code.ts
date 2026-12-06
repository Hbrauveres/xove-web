// The code check: the code-quality rules a script can measure (the workspace's code-quality skill
// lists them all). Run from app/: npm run check:code [-- <folder> --all --json]. The guard
// (npm run guard) runs it with --json and compares its counts with checks/known-findings.json.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";
import { checkLayout, LAYOUT_RULES } from "./check-layout.ts";
import { blank, stringSpans, withoutComments } from "./text-scan.ts";

export const RULES = {
  size: "over 300 lines (one job per file)",
  noTest: "code with logic but no .test file beside it",
  testName: "test named .spec (rename to .test: a spec is a workspace requirement document)",
  orphanTest: "test or stories file with no file of the same name beside it",
  noStories: "component with no stories beside it, for Storybook (ADR-0089)",
  storiesPlace: "stories for something that isn't a component in a components/ folder of the new structure",
  partPlace: "a utils, constants, types or enum file outside its kind's folder (utils/, constants/, types/, enums/)",
  partInCode:
    "a type, named constant or helper inside working code: types to types/, constants to constants/, helpers to utils/",
  literal: "a colour, size, duration, easing, layer or breakpoint written in CSS (use its token in tokens.css)",
  domQuery:
    "querySelector/closest/getElementById in a component: finding other parts through the page (pass a ref or context)",
  crossCss: "CSS module imported from another folder",
  livekit: "livekit-client imported outside services/",
  history: "spec, issue or decision number in a comment or a test's title (history belongs in commits and docs)",
  mutable: "module-level mutable export (export let/var)",
  structure: "outside the folder structure (routes/ features/ shared/ services/ testing/)",
  naming: "file name not kebab-case with a type suffix",
  realWait: "test waits in real time: a sleep or a waitFor/findBy timeout over 1 s (use fake timers and a fixed clock)",
  sharedData: "test data or let shared at file level (build it per test with a factory)",
  disable: "a comment that switches a check off (oxlint-disable, @ts-ignore, @ts-expect-error…): fix the code instead",
  lineLength: "a line over 120 characters (Prettier doesn't wrap strings and comments: break them yourself)",
  ...LAYOUT_RULES,
} as const;

export type Rule = keyof typeof RULES;
export type Finding = { rule: Rule; file: string; line: number; text: string };

/** Prettier's width (.prettierrc.json): what it can't wrap must stay inside it too. */
const MAX_LINE = 120;
const isTest = (f: string) => /\.(spec|test)\.tsx?$/.test(f);
/** A component's states in Storybook (ADR-0089): like a test, it's never part of the app. */
const isStories = (f: string) => /\.stories\.tsx$/.test(f);
/** A component or page in a new-structure `components/` folder: it has its states in Storybook. */
// A feature's components may sit one area deep (ADR-0105); shared/'s are flat.
const isShown = (f: string) =>
  /^(features\/[^/]+\/components\/([^/]+\/)?|shared\/components\/)[^/]+\/[^/]+\.(component|page)\.tsx$/.test(f);
const isCode = (f: string) => /\.tsx?$/.test(f) && !isTest(f) && !isStories(f) && !f.endsWith(".d.ts");
const noLogic = (f: string) =>
  /(\.types|\.enum|\.constants)\.ts$/.test(f) ||
  /(^|\/)index\.ts$/.test(f) ||
  /(^|\/)testing\//.test(f) ||
  /(^|\/)(vite-env|setup)\.ts$/.test(f);
/** A file's test sits beside it, named the same. */
const testStemOf = (r: string) => r.replace(/\.tsx?$/, "");
const codeStemOf = (r: string) => r.replace(/\.(spec|test)\.tsx?$/, "");

/** Each kind of part, and the folder it lives in. */
const PART_FOLDERS: Record<string, string> = { util: "utils", constants: "constants", types: "types", enum: "enums" };
const partOf = (r: string) => /\.(util|constants|types|enum)\.ts$/.exec(r)?.[1];

/** Working code: what makes the app work, as opposed to its parts, its tests and the shared test fakes. */
const isWorking = (r: string) => isCode(r) && !noLogic(r) && !partOf(r);

/** A type, named constant or helper declared at the top of a working file; a hook's, component's or page's only job is its export. */
const PART_DECLARATION = [
  /^\s*(export )?(declare )?(type|interface|enum) \w+\b(<[^>]*>)?\s*(=|\{|extends)/,
  /^(export )?const [A-Z][A-Z0-9_]*\s*(:[^=]+)?=/,
  /^(async )?function\*? \w/,
  /^(let|var) \w/,
  /^const [a-z]\w*\s*(:[^=]+)?=\s*(async\s*)?(function\b|\(|<|\w+\s*=>)/,
  /^const \w+\s*(:[^=]+)?=\s*(["'`[{\d-]|true\b|false\b|null\b)/,
];
/** A class kept to itself: a helper, except in a service, an adapter or a store, where the class is the job. */
const HELPER_CLASS = /^class \w/;
const HELPER_EXPORT = [
  /^export (async )?function (?!use[A-Z])[a-z]/,
  /^export const (?!use[A-Z])[a-z]\w*\s*=\s*(async\s*)?\(/,
];
/** A function's or method's signature with an object type written in it. */
const SIGNATURE = /function |=>|^\s+(?:(?:private|public|protected|async|static|readonly)\s+)*#?\w+\s*[(<]/;
const INLINE_TYPE = /:\s*\{\s*\w+\??\s*:|:\s*\{\s*$/;
/** An object type written anywhere: a type argument, a cast, or props typed after a destructured parameter. */
const INLINE_TYPE_ANYWHERE = /(<|\bas\s+)\{\s*\w+\??\s*:|^\s*\}\s*:\s*\{/;

/**
 * A part outside its kind's folder, or working code inside a parts folder.
 */
function misplacedPart(r: string): boolean {
  const part = partOf(r);
  const folder = r.split("/").at(-2) ?? "";
  if (!part) return /\.tsx?$/.test(r) && Object.values(PART_FOLDERS).includes(folder);
  return folder !== PART_FOLDERS[part];
}

const isTokenFile = (f: string) => /(^|\/)tokens\.css$/.test(f);
// A value written in CSS rather than named in tokens.css. Zero isn't a value (`0`, `0s`), and a
// token's own name (`var(--space-2)`) isn't one either; `%` and `fr` share out a layout.
const CSS_VALUE = [
  /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|cubic-bezier)\(/i,
  // A number with a unit (px, rem, em… ms, s), written out: no regular expression is built from data.
  /(?<![\w.#])(?<!\w-)(?!0+(?:\.0+)?(?:px|rem|em|ex|ch|pt|pc|cm|mm|in|q|vw|vh|vmin|vmax|vi|vb|[dsl]v[hw]|cq[whib]|cqmin|cqmax|ms|s)\b)(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|ex|ch|pt|pc|cm|mm|in|q|vw|vh|vmin|vmax|vi|vb|[dsl]v[hw]|cq[whib]|cqmin|cqmax|ms|s)\b/i,
  /z-index\s*:\s*-?[1-9]/i,
];
/** CSS's named colours, but the keywords that aren't a colour of their own (`transparent`, `currentColor`). */
const COLOUR_NAMES = new Set(
  [
    "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood",
    "cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod",
    "darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon",
    "darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray",
    "dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green",
    "greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon",
    "lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon",
    "lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen",
    "magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue",
    "mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy",
    "oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip",
    "peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown",
    "seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal",
    "thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen",
  ]
    .join(" ")
    .split(" "),
);
/** The parts of a line that hold values: what follows each property's colon, or a whole line that goes on from one. */
const valuesOf = (line: string) => {
  const declarations = [...line.matchAll(/(?<![\w-])[\w-]+\s*:([^;{}]*)/g)].map((m) => m[1] ?? "");
  if (declarations.length) return declarations.join(" ");
  return /[{}]/.test(line) ? "" : line;
};
/** A CSS colour named as a whole word in a line's values (`red`, never `--red-50` or `reddish`). */
const namesAColour = (values: string) =>
  values
    .toLowerCase()
    .split(/[^\w-]+/)
    .some((word) => COLOUR_NAMES.has(word));
const writesAValue = (line: string) => CSS_VALUE.some((re) => re.test(line)) || namesAColour(valuesOf(line));
const NAME =
  /^[a-z0-9]+(-[a-z0-9]+)*\.(component|page|hook|util|service|adapter|store|model|selectors|constants|enum|types|factory)(\.module)?\.(tsx?|css)$|^[a-z0-9]+(-[a-z0-9]+)*\.(component|page|hook|util|service|adapter|store|model|selectors)\.test\.tsx?$|^[a-z0-9]+(-[a-z0-9]+)*\.(component|page)\.stories\.tsx$|^(tokens|global)\.css$/;
/** A spec, issue, decision or design round named by its number: history, which belongs in commits and docs. */
const HISTORY = /\b[Ss]pecs? 0\d{3}|\bADR-\d{4}|#\d{2,4}\b|[Dd]esign decision \d+|\bround \d+/;
/** A test's or a group's title: `describe("…"`, `it.skip("…"`; never a method such as `.test(`. */
const TITLE = /(?<![.\w])(?:describe|it|test)(?:\.\w+)?\(\s*((["'`])(?:\\.|(?!\2)[^\\])*\2)/g;

/**
 * History in the tooling (e2e/, scripts/, .storybook/), which the other rules leave alone: a number in a
 * comment or in a test's title. A string that only holds a test's data isn't read, comment-like or not.
 */
export function historyInTooling(file: string, text: string): Finding[] {
  return text.split("\n").flatMap((l, i) => {
    const spans = stringSpans(l);
    const code = blank(l, spans, '""');
    const at = code.search(/\/\/|\/\*|^\s*\*/);
    const inString = (at: number) => spans.some(([from, to]) => at > from && at < to);
    const title = [...l.matchAll(TITLE)].find((m) => !inString(m.index))?.[1] ?? "";
    const hit = (at >= 0 && HISTORY.test(code.slice(at))) || HISTORY.test(title);
    return hit ? [{ rule: "history" as const, file, line: i + 1, text: l.trim().slice(0, 90) }] : [];
  });
}

/** Every history finding in the tooling folders under `app` (paths relative to it). */
export function checkTooling(app: string, folders = ["e2e", "scripts", ".storybook"]): Finding[] {
  return folders
    .map((f) => join(app, f))
    .filter((f) => existsSync(f))
    .flatMap(walk)
    .filter((f) => /\.(tsx?|mjs|js)$/.test(f))
    .flatMap((f) => historyInTooling(relative(app, f), readFileSync(f, "utf8")));
}

/**
 * The files named by what reads them rather than by their kind: the app's entry, its test and Vite's types; the
 * tests' setup, which the test runner's config names; and a fake, which stands in for a service in the tests only.
 */
const OWN_NAME =
  /^(main(\.test)?|vite-env\.d)\.tsx?$|^testing\/setup(\.test)?\.tsx?$|^testing\/fakes\/[a-z0-9]+(-[a-z0-9]+)*\.fake\.ts$/;

// Findings of one file, from its path (relative to src) and its text: [{ rule, line, text }].
export function analyse(r: string, text: string, exists: (path: string) => boolean): Finding[] {
  const out: Finding[] = [];
  const add = (rule: Rule, line = 0, t = "") => out.push({ rule, file: r, line, text: t.trim().slice(0, 90) });
  const top = r.split("/")[0];
  if (!/\.(tsx?|css)$/.test(r)) return out;
  if (r.includes("/") && !["routes", "features", "shared", "services", "testing"].includes(top)) add("structure");
  if (!/(^|\/)index\.ts$/.test(r) && !OWN_NAME.test(r) && !NAME.test(basename(r))) add("naming");
  const lines = text.split("\n");
  if (isCode(r) && lines.length > 300) add("size", 0, `${lines.length} lines`);
  if (isCode(r) && !noLogic(r)) {
    const stem = testStemOf(r);
    const test = [".test.ts", ".test.tsx"].some((e) => exists(stem + e));
    const spec = [".spec.ts", ".spec.tsx"].some((e) => exists(stem + e));
    if (!test && !spec) add("noTest");
    else if (!test) add("testName");
  }
  if (isTest(r) && !/(^|\/)testing\//.test(r)) {
    if (![".ts", ".tsx"].some((e) => exists(codeStemOf(r) + e))) add("orphanTest");
  }
  if (isStories(r) && !exists(r.replace(/\.stories\.tsx$/, ".tsx"))) add("orphanTest");
  if (isShown(r) && !exists(r.replace(/\.tsx$/, ".stories.tsx"))) add("noStories");
  if (isStories(r) && !isShown(r.replace(/\.stories\.tsx$/, ".tsx"))) add("storiesPlace");
  if (!isTest(r) && misplacedPart(r)) add("partPlace");
  const working = isWorking(r) && top !== "testing";
  const jobOnly = /\.(component|page|hook)\.tsx?$/.test(r);
  const cssLines = r.endsWith(".css") ? withoutComments(text).split("\n") : [];
  lines.forEach((l, i) => {
    const n = i + 1,
      comment = /^\s*(\/\/|\*|\/\*)/.test(l) || /\/\/ /.test(l) || /\/\*/.test(l);
    if (r.endsWith(".css") && !isTokenFile(r) && writesAValue(cssLines[i] ?? "")) add("literal", n, l);
    if (isCode(r) && r.endsWith(".tsx") && /\.(querySelector|querySelectorAll|getElementById|closest)\(/.test(l))
      add("domQuery", n, l);
    if (isCode(r) && /from\s+["']\.\.\/[^"']*\.module\.css["']/.test(l)) add("crossCss", n, l);
    if (isCode(r) && /from\s+["']livekit-client["']/.test(l) && top !== "services") add("livekit", n, l);
    if (comment && HISTORY.test(l)) add("history", n, l);
    if (isCode(r) && /^export (let|var) /.test(l)) add("mutable", n, l);
    if (
      working &&
      (PART_DECLARATION.some((re) => re.test(l)) ||
        (jobOnly && HELPER_EXPORT.some((re) => re.test(l))) ||
        (!/\.(service|adapter|store)\.ts$/.test(r) && HELPER_CLASS.test(l)) ||
        (SIGNATURE.test(l) && INLINE_TYPE.test(l)) ||
        INLINE_TYPE_ANYWHERE.test(l))
    )
      add("partInCode", n, l);
    if (
      isTest(r) &&
      /setTimeout\(\s*r(?:esolve)?\s*,|\bsleep\(|\bwait\(\s*\d|timeout:\s*[1-9]\d{3,}|\},\s*\d{4,}\)\s*(?:;\s*)?$/.test(
        l,
      ) &&
      !/timeout:\s*1000\b/.test(l)
    )
      add("realWait", n, l);
    if (
      isTest(r) &&
      (/^let \w/.test(l) ||
        /^const \w+[ \t]*(?::[^=]*)?=\s*(new |(?!vi\.mock\b|Date\.parse\("[^"]*"\))[a-zA-Z_][\w.]*\()/.test(l))
    )
      add("sharedData", n, l);
    if (isCode(r) && /(oxlint|eslint)-disable|@ts-(ignore|expect-error|nocheck)|jscpd:ignore|prettier-ignore/.test(l))
      add("disable", n, l);
    if (isCode(r) && l.length > MAX_LINE) add("lineLength", n, `${l.length} characters`);
  });
  // A test's title is history's other hiding place: read as in the tooling, once per line.
  if (isTest(r) || isStories(r)) {
    const flagged = new Set(out.filter((f) => f.rule === "history").map((f) => f.line));
    for (const f of historyInTooling(r, text)) if (!flagged.has(f.line)) out.push(f);
  }
  return out;
}

/** Folders of code nobody writes: the packages, and the harness as built for the tests. */
const NOT_WRITTEN = new Set(["node_modules", ".harness-build"]);

const walk = (p: string): string[] =>
  statSync(p).isDirectory() ? readdirSync(p).flatMap((n) => (NOT_WRITTEN.has(n) ? [] : walk(join(p, n)))) : [p];

/** Every finding under `src` (paths relative to it), or under one folder or file of it. */
export function checkCode(src: string, target = src): Finding[] {
  const scope = relative(src, target);
  const code = new Map(
    walk(src)
      .filter((f) => /\.tsx?$/.test(f))
      .map((f) => [relative(src, f), readFileSync(f, "utf8")] as const),
  );
  const layout = checkLayout(code).filter((f) => !scope || f.file === scope || f.file.startsWith(`${scope}/`));
  return [
    ...walk(target).flatMap((f) => analyse(relative(src, f), readFileSync(f, "utf8"), (y) => existsSync(join(src, y)))),
    ...layout,
  ];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const src = resolve("src");
  const target = resolve(args.find((a) => !a.startsWith("--")) ?? src);
  const findings = checkCode(src, target);
  if (args.includes("--json")) {
    console.log(JSON.stringify(findings));
  } else {
    for (const [rule, what] of Object.entries(RULES)) {
      const list = findings.filter((x) => x.rule === rule);
      if (!list.length) continue;
      console.log(`\n${what}: ${list.length}`);
      for (const x of args.includes("--all") ? list : list.slice(0, 15))
        console.log(`  ${x.file}${x.line ? ":" + x.line : ""}${x.text ? "  " + x.text : ""}`);
      if (!args.includes("--all") && list.length > 15) console.log(`  … ${list.length - 15} more (--all)`);
    }
    console.log(
      `\n${findings.length ? findings.length + " findings" : "No findings"} under ${relative(src, target) || "src"}.`,
    );
  }
  process.exitCode = findings.length && !args.includes("--json") ? 1 : 0;
}
