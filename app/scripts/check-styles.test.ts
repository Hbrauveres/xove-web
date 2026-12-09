import postcss from "postcss";
import { describe, expect, it } from "vitest";
import {
  contrast,
  contrastProblems,
  disabledColourProblems,
  smallFontProblems,
  PICTURE_MARK,
  smallTextProblems,
  faviconProblems,
  glassFilterProblems,
  mixedVendorRules,
  reducedMotionProblems,
  tokensOf,
  duplicateTokens,
} from "./check-styles.ts";

const tokens = (css: string) => tokensOf(postcss.parse(css));
/** A palette that passes, with one token changed. */
const palette = (change: Record<string, string> = {}) => {
  const base: Record<string, string> = {
    ground: "#0c0c0d",
    surface: "#161617",
    "surface-raised": "#1b1b1d",
    text: "#ebebec",
    "text-muted": "#9a9a9f",
    "text-muted-glass": "#cfcfd4",
    "warn-glass": "#ebce84",
    "text-muted-drawer": "#e4e4e8",
    "warn-drawer": "#f4e4bb",
    accent: "#ef4b4b",
    "accent-ink": "#3a0808",
    ...change,
  };
  return `:root { ${Object.entries(base)
    .map(([k, v]) => `--${k}: ${v};`)
    .join(" ")} }`;
};

describe("the style check: one name per token", () => {
  it("refuses a token declared twice, which would replace the first everywhere", () => {
    const root = postcss.parse(":root { --card-top: 7.75rem; --gap: 1rem; --card-top: 0.875rem; }");
    expect(duplicateTokens(root)).toEqual([
      "--card-top is declared twice in tokens.css: give one of them another name",
    ]);
    expect(duplicateTokens(postcss.parse(":root { --a: 1px; --b: 2px; }"))).toEqual([]);
  });
});

describe("the style check: contrast", () => {
  it("measures contrast as WCAG does: black on white is 21:1, a colour on itself 1:1", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrast("#777777", "#777777")).toBe(1);
  });

  it("passes a palette whose text reads on every surface", () => {
    expect(contrastProblems(tokens(palette()))).toEqual([]);
  });

  it("names a text colour too faint for a surface, and a missing token", () => {
    expect(contrastProblems(tokens(palette({ "text-muted": "#333336" })))).toEqual(
      expect.arrayContaining([expect.stringMatching(/^--text-muted on --ground: [\d.]+:1, needs 4.5:1$/)]),
    );
    expect(contrastProblems(tokens(":root { --text: #ffffff; }"))).toContain("--text on --ground: a token is missing");
  });

  it("names a colour it can't measure, instead of letting it pass", () => {
    for (const unread of ["#111", "rgb(20, 20, 20)", "var(--black)"]) {
      expect(contrastProblems(tokens(palette({ ground: unread })))).toContain(
        `--text on --ground: "${unread}" isn't a #rrggbb colour this check can measure`,
      );
    }
  });
});

describe("the style check: one browser per rule", () => {
  it("names a rule that mixes -webkit- and -moz- pseudo-elements", () => {
    const css = postcss.parse(
      ".r::-webkit-slider-thumb, .r::-moz-range-thumb { width: 12px; }\n.r::-webkit-slider-thumb { height: 12px; }",
    );
    expect(mixedVendorRules(css, "Range.module.css")).toEqual([expect.stringMatching(/^Range\.module\.css:1: /)]);
  });
});

describe("the style check: glass blurs only", () => {
  const glass = (rule: string, root = "") => glassFilterProblems(postcss.parse(rule), "Panel.module.css", tokens(root));

  it("passes a blur, through a token or written out", () => {
    expect(glass(".p { backdrop-filter: var(--f); }", ":root { --b: 22px; --f: blur(var(--b)); }")).toEqual([]);
    expect(glass(".p { backdrop-filter: blur(8px); }")).toEqual([]);
  });

  it("names a hand-written -webkit-backdrop-filter: the build then drops the unprefixed one", () => {
    expect(glass(".p { backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }")).toEqual([
      expect.stringMatching(/^Panel\.module\.css:1: -webkit-backdrop-filter .*the build adds it/),
    ]);
  });

  it("names a glass whose filter does more than blur, even through a token", () => {
    const chain = ":root { --b: 22px; --f: blur(var(--b)) brightness(0.55) saturate(1.2); }";
    expect(glass(".p { backdrop-filter: var(--f); }", chain)).toEqual([
      expect.stringMatching(/^Panel\.module\.css:1: .*brightness/),
    ]);
  });
});

describe("the style check: reduced motion", () => {
  it("passes when one rule stops every animation and transition", () => {
    const css = postcss.parse(
      "@media (prefers-reduced-motion: reduce) { *, *::before { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }",
    );
    expect(reducedMotionProblems(css)).toEqual([]);
  });

  it("fails when the rule is gone, or stops only animations", () => {
    expect(reducedMotionProblems(postcss.parse("* { color: red; }"))).toHaveLength(1);
    const half = postcss.parse("@media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms; } }");
    expect(reducedMotionProblems(half)).toHaveLength(1);
  });
});

describe("the favicon's colours", () => {
  const page = new Map([
    ["ground", "#0c0c0d"],
    ["text", "#ebebec"],
    ["accent", "#ef4b4b"],
  ]);

  it("pass while they match the tokens, and are named when one drifts", () => {
    expect(faviconProblems(page, { ground: "#0c0c0d", ink: "#ebebec", red: "#ef4b4b" })).toEqual([]);
    expect(faviconProblems(page, { ground: "#0c0c0d", ink: "#ebebec", red: "#ff0000" })).toEqual([
      "the favicon's red (#ff0000) isn't --accent (#ef4b4b)",
    ]);
  });
});

describe("readable text", () => {
  it("names a text size under 11 px, not one at 11 px or a size that isn't text", () => {
    const sizes = tokens(
      ":root { --text-10: 0.625rem; --text-11: 0.6875rem; --text-xs: 0.75rem; --tracking-6: 0.06em; }",
    );
    expect(smallTextProblems(sizes)).toEqual(["--text-10 is 0.625rem: text is never smaller than 11 px"]);
  });

  it("names a font size under 11 px in any rule, by its token or its own value", () => {
    const sizes = tokens(":root { --size-2-5: 0.625rem; --text-11: 0.6875rem; }");
    const css = (rule: string) => smallFontProblems(postcss.parse(rule), "a.css", sizes);
    expect(css(".a { font-size: var(--text-11); }")).toEqual([]);
    expect(css(".a { font-size: var(--size-2-5); }")).toEqual([
      "a.css: font-size var(--size-2-5) is 0.625rem: text is never smaller than 11 px",
    ]);
    expect(css(".a { font-size: 0.5rem; }")).toHaveLength(1);
  });

  it("reads the size inside a font shorthand, not its weight or its family", () => {
    const sizes = tokens(":root { --size-2: 0.5rem; --text-11: 0.6875rem; --font-mono: monospace; }");
    const css = (rule: string) => smallFontProblems(postcss.parse(rule), "a.css", sizes);
    expect(css(".a { font: 500 var(--text-11) var(--font-mono); }")).toEqual([]);
    expect(css(".a { font: 600 var(--size-2)/1.2 var(--font-mono); }")).toEqual([
      "a.css: font var(--size-2) is 0.5rem: text is never smaller than 11 px",
    ]);
  });

  it("lets a picture's text be drawn small, only in a stylesheet marked as a picture", () => {
    const sizes = tokens(":root { --size-2: 0.5rem; }");
    const css = (sheet: string) => smallFontProblems(postcss.parse(sheet), "a.css", sizes);
    expect(css(`/* ${PICTURE_MARK}: the room, drawn small */ .chip { font-size: var(--size-2); }`)).toEqual([]);
    expect(css("/* the room, drawn small */ .chip { font-size: var(--size-2); }")).toHaveLength(1);
  });

  it("allows the disabled colour only on a disabled control", () => {
    const css = (rule: string) => disabledColourProblems(postcss.parse(rule), "a.css");
    expect(css(".tab[aria-disabled='true'] { color: var(--text-disabled); }")).toEqual([]);
    expect(css(".time { color: var(--text-disabled); }")).toEqual([
      "a.css: .time uses --text-disabled, which is only for a disabled control",
    ]);
  });

  it("asks the words and the glass's quiet grey for 4.5 : 1 on the glass over a white stream", () => {
    const onGlass = (change: Record<string, string>) =>
      contrastProblems(tokens(palette(change))).filter((p) => p.includes("glass-over-white"));
    expect(onGlass({ "text-muted-glass": "#77777b" })).toEqual([expect.stringContaining("--text-muted-glass")]);
    expect(onGlass({ text: "#77777b" })).toEqual([expect.stringContaining("--text on")]);
    expect(onGlass({ "warn-glass": "#e0b341" })).toEqual([expect.stringContaining("--warn-glass")]);
  });

  it("asks the drawer's words, quiet grey and amber for 4 : 1 on its glass over the stage's light at its brightest", () => {
    const onDrawer = (change: Record<string, string>) =>
      contrastProblems(tokens(palette(change))).filter((p) => p.includes("drawer-over-light"));
    expect(onDrawer({})).toEqual([]);
    expect(onDrawer({ "text-muted-drawer": "#cfcfd4" })).toEqual([expect.stringContaining("--text-muted-drawer")]);
    expect(onDrawer({ "warn-drawer": "#ebce84" })).toEqual([expect.stringContaining("--warn-drawer")]);
    expect(onDrawer({ text: "#cfcfd4" })).toEqual([expect.stringContaining("--text on")]);
  });

  it("leaves the page's quiet grey off the glass, where the glass's own grey stands in for it", () => {
    const onGlass = contrastProblems(tokens(palette())).filter((p) => p.includes("glass-over-white"));
    expect(onGlass).toEqual([]);
  });
});
