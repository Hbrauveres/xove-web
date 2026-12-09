// Checks the stylesheets for what a test can't see in jsdom and a person would: text readable on
// every surface, rules a browser would drop whole, and motion turned off for anyone who asks.
// Run from app/: npm run check:styles (Node 22.18+ strips the types). It runs in the commit checks.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import postcss, { type Root } from "postcss";
import { FAVICON } from "../src/shared/components/wordmark/constants/favicon.constants.ts";

/** The surfaces text sits on, and each text colour with the contrast it needs there (WCAG AA). */
const SURFACES = ["ground", "surface", "surface-raised"];
const TEXTS: [string, number][] = [
  ["text", 4.5],
  ["text-muted", 4.5],
  ["accent", 4.5],
];
/**
 * The Panel's glass over the brightest stream, white, as it renders (measured in the browser):
 * its text is checked there too. Change it with `--panel` or `--panel-filter`.
 */
export const GLASS_OVER_WHITE = "#59595a";
/**
 * The drawer's glass over the stage's light at its brightest, a white page on the stage, where the
 * drawer's words sit (measured in the browser at 1920 × 1080). Change it with `--panel-drawer`.
 */
export const DRAWER_OVER_LIGHT = "#6c6c6d";
/**
 * The drawer's text there needs 4 : 1, not 4.5: a stage is rarely a whole white page, and the drawer
 * stays see-through (the design sheet, "A drawer is lighter glass than a popup").
 */
const DRAWER_WORST_CASE = 4;
/** The smallest text, in rem (11 px). */
const SMALLEST_TEXT_REM = 0.6875;
/** How deep tokens may point at tokens before resolving stops. */
const VAR_DEPTH = 8;

/** The custom properties declared on `:root`, as name → value. */
export function tokensOf(root: Root) {
  const tokens = new Map<string, string>();
  root.walkRules(":root", (rule) => rule.walkDecls(/^--/, (d) => void tokens.set(d.prop.slice(2), d.value.trim())));
  return tokens;
}

/** A token declared twice on `:root`: the second silently replaces the first everywhere it's read. */
export function duplicateTokens(root: Root) {
  const seen = new Set<string>();
  const twice: string[] = [];
  root.walkRules(":root", (rule) =>
    rule.walkDecls(/^--/, (d) => {
      if (seen.has(d.prop)) twice.push(`${d.prop} is declared twice in tokens.css: give one of them another name`);
      seen.add(d.prop);
    }),
  );
  return twice;
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** The contrast ratio between two `#rrggbb` colours, 1 to 21. */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Every text colour on every surface, and the ink on red, that falls short of its ratio. */
export function contrastProblems(tokens: Map<string, string>) {
  const problems: string[] = [];
  const check = (fg: string, bg: string, min: number) => {
    const [a, b] = [tokens.get(fg), tokens.get(bg)];
    if (!a || !b) return problems.push(`--${fg} on --${bg}: a token is missing`);
    // Only a plain #rrggbb can be measured here; anything else (#fff, rgb(), var()) would measure as
    // nothing and pass unseen, so it's named instead.
    const unread = [a, b].find((c) => !/^#[0-9a-f]{6}$/i.test(c));
    if (unread) return problems.push(`--${fg} on --${bg}: "${unread}" isn't a #rrggbb colour this check can measure`);
    const ratio = contrast(a, b);
    if (ratio < min) problems.push(`--${fg} on --${bg}: ${ratio.toFixed(2)}:1, needs ${min}:1`);
  };
  for (const bg of SURFACES) for (const [fg, min] of TEXTS) check(fg, bg, min);
  tokens.set("glass-over-white", GLASS_OVER_WHITE);
  // On glass the quiet grey and the amber are the glass's own (set by every piece of panel glass).
  for (const fg of ["text", "text-muted-glass", "warn-glass"]) check(fg, "glass-over-white", 4.5);
  tokens.set("drawer-over-light", DRAWER_OVER_LIGHT);
  // The drawer sets its own quiet grey and amber in place of the panel's.
  for (const fg of ["text", "text-muted-drawer", "warn-drawer"]) check(fg, "drawer-over-light", DRAWER_WORST_CASE);
  check("accent-ink", "accent", 4.5);
  return problems;
}

/** The favicon can't read the tokens, so it copies three of them: they must still match. */
export function faviconProblems(tokens: Map<string, string>, favicon: Record<"ground" | "ink" | "red", string>) {
  const pairs: [keyof typeof favicon, string][] = [
    ["ground", "ground"],
    ["ink", "text"],
    ["red", "accent"],
  ];
  return pairs
    .filter(([key, token]) => favicon[key] !== tokens.get(token))
    .map(([key, token]) => `the favicon's ${key} (${favicon[key]}) isn't --${token} (${tokens.get(token)})`);
}

/** Text sizes under 11 px: every `--text-*` size token in rem. */
export function smallTextProblems(tokens: Map<string, string>) {
  return [...tokens]
    .filter(([name, value]) => name.startsWith("text-") && /^[\d.]+rem$/.test(value))
    .filter(([, value]) => parseFloat(value) < SMALLEST_TEXT_REM)
    .map(([name, value]) => `--${name} is ${value}: text is never smaller than 11 px`);
}

/**
 * A stylesheet that says it draws a picture (a comment `check-styles: a picture`), whose text is
 * part of the drawing at the drawing's scale and hidden from screen readers (the landing page's room,
 * drawn small): its text may be under 11 px.
 */
export const PICTURE_MARK = "check-styles: a picture";

const isPicture = (root: Root) => {
  let marked = false;
  root.walkComments((c) => void (marked ||= c.text.includes(PICTURE_MARK)));
  return marked;
};

/** A declaration's font size in rem: `font-size`'s value, or the size in a `font` shorthand. */
function remOf(prop: string, value: string, tokens: Map<string, string>) {
  const parts = prop === "font" ? value.split(/\s+/).map((part) => part.split("/")[0] ?? "") : [value.trim()];
  for (const part of parts) {
    const name = /^var\(--([\w-]+)\)$/.exec(part)?.[1];
    const resolved = name ? tokens.get(name) : part;
    const rem = /^([\d.]+)rem$/.exec(resolved ?? "")?.[1];
    if (rem !== undefined) return { shown: part, resolved, rem: parseFloat(rem) };
  }
  return undefined;
}

/** Text set under 11 px anywhere but in a picture: a `font-size` or `font` whose token, or own value, is smaller. */
export function smallFontProblems(root: Root, file: string, tokens: Map<string, string>) {
  const problems: string[] = [];
  if (isPicture(root)) return problems;
  root.walkDecls(/^font(-size)?$/, (d) => {
    const size = remOf(d.prop, d.value, tokens);
    if (size && size.rem < SMALLEST_TEXT_REM)
      problems.push(`${file}: ${d.prop} ${size.shown} is ${size.resolved}: text is never smaller than 11 px`);
  });
  return problems;
}

/** The disabled colour is only a disabled control's: never on readable text. */
export function disabledColourProblems(root: Root, file: string) {
  const problems: string[] = [];
  root.walkDecls("color", (d) => {
    const selector = d.parent?.type === "rule" ? (d.parent as { selector: string }).selector : "";
    if (d.value.includes("--text-disabled") && !/disabled/.test(selector))
      problems.push(`${file}: ${selector} uses --text-disabled, which is only for a disabled control`);
  });
  return problems;
}

/** Rules mixing two browsers' pseudo-elements: a browser drops a whole rule with a selector it doesn't know. */
export function mixedVendorRules(root: Root, file: string) {
  const problems: string[] = [];
  root.walkRules((rule) => {
    const vendors = new Set([...rule.selector.matchAll(/::-(webkit|moz)-/g)].map(([, v]) => v));
    if (vendors.size > 1)
      problems.push(
        `${file}:${rule.source?.start?.line}: "${rule.selector}" mixes -webkit- and -moz-; split it in two rules`,
      );
  });
  return problems;
}

/** A `var(--x)` replaced by its token's value, until none is left (an unknown one stays as is). */
const resolved = (value: string, tokens: Map<string, string>, depth = 0): string => {
  const next = value.replace(/var\(--([\w-]+)\)/g, (all: string, name: string) => tokens.get(name) ?? all);
  return next === value || depth > VAR_DEPTH ? next : resolved(next, tokens, depth + 1);
};

/**
 * Glass blurs only, written once:
 * - backdrop-filter only: the build adds -webkit-backdrop-filter itself, and a hand-written one
 *   after a var() value makes it drop the unprefixed line, so Chrome gets no blur at all;
 * - blur() only (brightness, saturate…): its colour darkens it, a lighter filter to draw.
 */
export function glassFilterProblems(root: Root, file: string, tokens: Map<string, string>) {
  const problems: string[] = [];
  root.walkDecls("-webkit-backdrop-filter", (d) => {
    problems.push(
      `${file}:${d.source?.start?.line}: -webkit-backdrop-filter — write backdrop-filter only, the build adds it`,
    );
  });
  root.walkDecls("backdrop-filter", (d) => {
    const value = resolved(d.value, tokens);
    const steps = value.match(/(?<![a-z-])[a-z-]+\(/g) ?? [];
    if (steps.some((s) => s !== "blur(" && s !== "var("))
      problems.push(
        `${file}:${d.source?.start?.line}: ${d.prop}: ${value} — glass blurs only (blur()), its colour darkens it`,
      );
  });
  return problems;
}

/** The global rule that stops animations and transitions for anyone who asks for reduced motion. */
export function reducedMotionProblems(globalCss: Root) {
  let found = false;
  globalCss.walkAtRules("media", (media) => {
    if (!/prefers-reduced-motion:\s*reduce/.test(media.params)) return;
    media.walkRules((rule) => {
      const every = rule.selectors.includes("*");
      const props = new Set<string>();
      rule.walkDecls((d) => void props.add(d.prop));
      if (every && props.has("animation-duration") && props.has("transition-duration")) found = true;
    });
  });
  return found
    ? []
    : ["global.css: no rule under @media (prefers-reduced-motion: reduce) stops every animation and transition (*)"];
}

/** Every check over the app's stylesheets under `src`. */
export function checkStyles(src: string) {
  const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((p) => p.endsWith(".css"));
  const parsed = files.map((file) => ({
    file,
    root: postcss.parse(readFileSync(join(src, file), "utf8"), { from: file }),
  }));
  const tokens = parsed.find((p) => p.file.endsWith("shared/styles/tokens.css"));
  const global = parsed.find((p) => p.file.endsWith("shared/styles/global.css"));
  if (!tokens) return ["src/shared/styles/tokens.css not found"];
  if (!global) return ["src/shared/styles/global.css not found"];
  return [
    ...duplicateTokens(tokens.root),
    ...contrastProblems(tokensOf(tokens.root)),
    ...faviconProblems(tokensOf(tokens.root), FAVICON),
    ...smallTextProblems(tokensOf(tokens.root)),
    ...parsed.flatMap(({ root, file }) => disabledColourProblems(root, file)),
    ...parsed.flatMap(({ root, file }) => smallFontProblems(root, file, tokensOf(tokens.root))),
    ...parsed.flatMap(({ root, file }) => mixedVendorRules(root, file)),
    ...parsed.flatMap(({ root, file }) => glassFilterProblems(root, file, tokensOf(tokens.root))),
    ...reducedMotionProblems(global.root),
  ];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const problems = checkStyles(join(import.meta.dirname, "../src"));
  for (const p of problems) console.error(p);
  console.log(
    problems.length
      ? `${problems.length} style problems.`
      : "Styles: contrast, browser rules, glass and reduced motion all hold.",
  );
  process.exit(problems.length ? 1 : 0);
}
