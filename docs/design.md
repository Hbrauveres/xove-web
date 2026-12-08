# Design sheet

Everything Xovê looks like, in one place: the name, the mark, the icons, the colours, the type, the shapes and motion, every control, and each screen on a desktop, and the one screen phones and tablets see. It's the reference for new work: **use what's here before adding anything new**, and update this page in the same PR when the look changes.

The pictures are shot from the real app (`design-sheet.mjs`, see [Keeping this page current](#keeping-this-page-current)). The values come from the code: `app/src/shared/styles/tokens.css` (the tokens: every value the CSS uses), `app/src/brand/` (the mark) and each component's CSS module.

![The room on a desktop](images/design/room-desktop.png)

## Contents

- [Name and voice](#name-and-voice)
- [The mark](#the-mark)
- [Icons and favicon](#icons-and-favicon)
- [Colour](#colour)
- [Type](#type)
- [Shape and spacing](#shape-and-spacing)
- [Motion](#motion)
- [Tokens](#tokens)
- [Controls](#controls)
- [Notifications and status](#notifications-and-status)
- [Screens and layouts](#screens-and-layouts)
- [Accessibility](#accessibility)
- [Rules for new work](#rules-for-new-work)
- [Keeping this page current](#keeping-this-page-current)

## Name and voice

- **Xovê**, with the circumflex, in every sentence and label. `xove` only where an accent can't go: the domain (`xove.app`), repos, code, image and container names. The wordmark is written in capitals, **XOVE**, and its red corner stands in for the ^.
- **Short, plain sentences**, in sentence case: "Share your screen", "Full-screen view", "Nobody live · 0 of 6 · 6 free", "See you on the big screen." No exclamation marks, no jargon.
- **An invitation, not an order:** a call to act asks or offers, never a command about someone's camera or screen.
- **A button's spoken name says the whole act** ("Share your screen", "Turn on your camera"), whatever its words or icon show.
- **As short as they can be:** a call to act says the act ("Go LIVE"); a state says plainly what is ("Nobody is sharing yet").
- **"Go LIVE" is said one way everywhere:** LIVE in capitals and in the accent red, like the room's LIVE marks (the landing page's neon LIVE is its own, the next version's). It's written as the word ("live") and set in capitals by its style, so a screen reader says the word, not its letters.
- **Public words** (the landing page, and any page someone sees before the room): a short headline with personality ("An easy **LIVE**, only on" the mark), then one short line with substance ("Got an invite? Start streaming now!").
- **Say what happens, then what to do:** "The room is full. You're 2nd in line." A disabled control says why in its tooltip.
- **The middle dot (·)** joins short facts on one line: "3 of 6 live · 3 free". Never beside a name: a name and what follows it are two pieces of text ([Rules](#rules-for-new-work)).
- **Every control has a spoken name** (`aria-label`) that says what it does or what it shows, holding any words it shows (so a voice command finds it): "Watch Rafa · screen", "4 people here", "Marina: account, connected".

## The mark

![The wordmark and the symbol](images/design/brand.png)

- **The wordmark:** [XOVE] in a slim viewfinder. The O is a record button: a white ring as thick as the letters and a red dot inside. Four corners frame the word; the **top-right corner is red**.
- **The symbol:** the record O alone, inside the same four corners. It's the app icon and the favicon.
- **Construction** (`app/src/shared/components/wordmark/utils/mark.util.ts`, the only place the geometry lives, every number named in its `constants/`): one grid with a cap height of 100 and a stroke of 10. Letter widths X 88, O 100, V 90, E 68, gaps 20. The viewfinder sits 28 from the letters, with arms of 24 (26 in the symbol). The dot's radius is 29.4 in an O 100 across. The X ends square, the V's tips are cut flat at the cap height.
- **Colours:** white strokes (`--text`, `#ebebec`), the red dot and corner (`--accent`, `#ef4b4b`), on the soft black ground. Never recoloured, outlined, stretched or put on a busy picture.
- **Drawn, not typed:** the `Wordmark` block (inline SVG, named "Xovê" for screen readers), `variant="full"` for the wordmark and `"icon"` for the symbol. It's a picture, not a keyboard stop.
- **Two sizes** (`shared/constants/mark.constants.ts`): **40 px** above a page's heading (sign-in, request access) and **32 px** in a header bar (the room's, admin's; about 110 px wide). The phone notice's symbol is 36 px, part of its drawing.
- **The hover animation** (the Wordmark's `mark-timeline.util.ts` and `useMarkAnimation`): pointing at the wordmark plays it once, in about 3 seconds. The left corners stay and the word slides under them until the X is gone, while the right corners close in on the O; the corners settle into the symbol; the dot double-blinks like a surprised eye; everything plays back. A new hover doesn't restart it, and it never plays with reduced motion.
- **Three optical sizes of the symbol** (`iconMark("large" | "small" | "tiny")`): **large** (64 px and up) is slim, about 70% of its square; **small** (32 px) and **tiny** (16 px) have heavier strokes and fill more of the square, tiny edge to edge. The outer edges match in all three.

![The wordmark at header size](images/design/wordmark.png)

## Icons and favicon

![The favicon at 16, 32 and 64 px](images/design/icons.png)

| File                     | What                                       | Notes                                                                                                                            |
| ------------------------ | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `app/public/favicon.svg` | The tiny symbol, for the tab and bookmarks | Its white parts turn soft black when the browser is in light mode (a `prefers-color-scheme` rule inside the file); the red stays |

**No home-screen app** while Xovê is desktop only: the page links no manifest and has no home-screen icons or app tags, so no browser offers to install it; Safari's "Add to Home Screen" only adds a bookmark. It comes back with the phones.

`node scripts/brand-icons.mjs` (from `app/`) rewrites the favicon from the Wordmark's geometry (`shared/components/wordmark/utils/`). A test fails if the favicon drifts from the geometry.

**Interface icons** are drawn inline as SVG in the components, on a 20 × 20 grid (12 × 12 for the small arrows), with round 1.5–2 px strokes in `currentColor`, so they take the colour of their button; "…" (`more`) is three solid dots, the one filled drawing. There's no icon library: a new icon follows the same grid and stroke.

## Colour

![The palette](images/design/palette.png)

Dark only: Xovê is a room for watching screens, so the chrome stays out of the way of whatever is on the stage.

| Token                 | Value                                 | Use                                                                                                                                                                                                                                                                |
| --------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--ground`            | `#0c0c0d`                             | The page: soft black                                                                                                                                                                                                                                               |
| `--surface`           | `#161617`                             | Panels                                                                                                                                                                                                                                                             |
| `--surface-raised`    | `#1b1b1d`                             | Raised surfaces, hovers on ghost buttons                                                                                                                                                                                                                           |
| `--line`              | `#2c2c2f`                             | Borders and dividers                                                                                                                                                                                                                                               |
| `--text`              | `#ebebec`                             | Text, white strokes, the mark                                                                                                                                                                                                                                      |
| `--text-muted`        | `#9a9a9f`                             | Secondary text                                                                                                                                                                                                                                                     |
| `--text-disabled`     | `#66666b`                             | **Only a disabled control's words**, never readable text: muted is the dimmest text anywhere                                                                                                                                                                       |
| `--accent`            | `#ef4b4b`                             | **The one accent**, red, the record light: live pills, on-air rings, the unseen count, focus rings, the switch when on, primary buttons                                                                                                                            |
| `--accent-ink`        | `#3a0808`                             | Text and icons on a red fill (4.7:1)                                                                                                                                                                                                                               |
| `--accent-soft`       | `rgba(239, 75, 75, 0.14)`             | Soft red glows and tints                                                                                                                                                                                                                                           |
| `--live`              | `#ef4b4b`                             | LIVE, the live dot, danger buttons                                                                                                                                                                                                                                 |
| `--ok`                | `#3fbf7f`                             | Connected, the seats bar, the mic level when it's sent                                                                                                                                                                                                             |
| `--warn`              | `#e0b341`                             | Reconnecting                                                                                                                                                                                                                                                       |
| `--glass`             | `rgba(10, 10, 11, 0.72)`              | The round buttons and pickers over the video (with an 8 px blur); the drop-ups are panel glass (`--panel`)                                                                                                                                                         |
| `--panel`             | `rgba(18, 18, 20, 0.7)`               | The [Panel](#the-panel)'s glass and the stage's drop-ups, with `--panel-filter`: its colour does the dimming, light enough to see the room through it                                                                                                              |
| `--panel-filter`      | blur 32 px (`--blur-8`), nothing else | The Panel's backdrop. Glass only blurs; its colour does the dimming (#249). Write `backdrop-filter` only: the build adds `-webkit-backdrop-filter`, and a hand-written one makes it drop the unprefixed line, so Chrome gets no blur. The style check refuses both |
| `--panel-line`        | `rgba(255, 255, 255, 0.08)`           | The panel's border and its tabs' line                                                                                                                                                                                                                              |
| `--text-muted-glass`  | `#cfcfd4`                             | The quiet grey on panel glass: every piece of it sets `--text-muted` to it inside, so quiet text reads 4.5:1 over a white picture behind the glass                                                                                                                 |
| `--warn-glass`        | `#ebce84`                             | The amber on panel glass: every piece of it sets `--warn` to it inside, for the same 4.5:1                                                                                                                                                                         |
| `--panel-drawer`      | `rgba(18, 18, 20, 0.45)`              | A drawer's glass beside the stage (the people drawer): lighter than a popup's, as it sits only over the stage's light. The drawer sets `--panel` to it                                                                                                             |
| `--text-muted-drawer` | `#e4e4e8`                             | The quiet grey on a drawer's glass, in place of `--text-muted-glass`: 4 : 1 over the stage's light at its brightest (a white page on the stage)                                                                                                                    |
| `--warn-drawer`       | `#f4e4bb`                             | The amber on a drawer's glass (the waiting line), in place of `--warn-glass`, for the same 4 : 1                                                                                                                                                                   |
| `--sel-bg`            | `var(--surface-raised)`               | The dark pill of a chosen option, and buttons in a row (Change)                                                                                                                                                                                                    |
| `--sel-shadow`        | `0 1px 2px rgba(0, 0, 0, 0.4)`        | Its shadow                                                                                                                                                                                                                                                         |
| `--sel-hover`         | `#26262a`                             | A button in a row, pointed at                                                                                                                                                                                                                                      |

- **Pure black `#000` only behind the video:** the stage, the previews, the small view and the camera's preview in the settings, as the picture's own frame. Nowhere else. A picture that fills the stage (its shape within 1% of the stage's) has nothing black behind it, so no sliver shows at an edge.
- **The speaking greens**, only for "this person is speaking": the tube `#2bcd68` at 85% (`--green-light-85`), the icon `#45e087` (`--green-lighter`), the glow `#16a34a` (`--green-*`). Nothing else is green but "connected" and a mic level that's sent.
- **Red is rare on purpose:** it means the brand or something live. Sliders are white and the switch is grey until it's on.
- **Avatars** without a photo get the person's own hue: `hsl(<hue> 42% 38%)` with a white initial. The hue comes from the person's id, so **everyone has one colour on every screen, me included**: I see myself in the colour my friends see me in.
- **The empty stage** is a near-black (`--grey-11`, `#0b0b0c`) under a sky a shade deeper at the top; the eye on its horizon is `--grey-15-flat` (`#0f0f0f`), just off it; its corners are a plain grey (`--grey-90`), the top right a red neon tube. Nothing round it glows.
- **The ambilight** takes its colour from the picture, never from the palette.
- **Contrast:** every text colour reaches 4.5:1 on every surface, 3:1 for faint labels. `npm run check:styles` computes it on every push ([Testing](testing.md#the-style-check)).

## Type

![The type scale](images/design/type.png)

| Font                                    | Token                | Use                                                                                   |
| --------------------------------------- | -------------------- | ------------------------------------------------------------------------------------- |
| **Bricolage Grotesque** 500 / 700 / 800 | `--font-display`     | Headings, the name of who's on the stage, big statements ("Go LIVE")                  |
| **IBM Plex Sans** 400 / 500 / 600       | `--font-body`        | Everything else: body, buttons, names in lists                                        |
| **IBM Plex Mono** 400 / 500             | `--font-mono`        | Counters and times: LIVE, `1:12:41`, section labels like "LIVE NOW"                   |
| **Inter Tight** 200 / 500               | `--entry-font-title` | The pages before the room: the landing page's headline (200), the cards' titles (500) |
| **Quicksand** 400                       | `--entry-font-neon`  | The landing page's neon LIVE                                                          |

| Size token   | rem    | px  | Typical use                            |
| ------------ | ------ | --- | -------------------------------------- |
| `--text-xs`  | 0.75   | 12  | Secondary lines, timestamps            |
| `--text-sm`  | 0.8125 | 13  | Names in rows, small buttons, captions |
| `--text-md`  | 0.9375 | 15  | Body (the default), buttons            |
| `--text-lg`  | 1.125  | 18  | Stage messages, dialog titles          |
| `--text-2xl` | 2.25   | 36  | The largest headings                   |

Body line height is 1.5; headings balance their lines (`text-wrap: balance`). Fonts load from Google Fonts with `display=swap`; fallbacks are Segoe UI and the system sans.

## Shape and spacing

| Token or value         | Use                                                     |
| ---------------------- | ------------------------------------------------------- |
| `--radius-1-5` 6 px    | Buttons, the small view, small boxes                    |
| `--radius-2-5` 10 px   | Cards, dialogs (the seat offer)                         |
| `--radius-4` 16 px     | Dropdown panels                                         |
| `--radius-pill` 999 px | Round buttons, the header's buttons, badges, dots, bars |
| `--gutter` 16 px       | The page's side margin                                  |

- **Frosted glass** for things floating over the stage or the page: dark (72% for the round buttons, 70% for panels, 45% for a drawer beside the stage) with a plain blur (8 px for the round buttons, 32 px for panels), never a filter chain. Written as `backdrop-filter` only: the build adds the `-webkit-` line, and a hand-written one makes it drop the plain one (the style check refuses it).
- **Glass fades itself, never its parent.** A blur only sees what's drawn in its own group: a parent with opacity below 1, a filter, a clip-path, a mask or `will-change` gives its glass an empty layer to blur, and the stream shows sharp through it. So no glass sits under such a parent, not even for the moment of a fade or an unroll: a group that fades sets `--chrome-fade` to 0 and each glass in it fades by its own opacity (the round buttons, the action pills, the sounds' sliders); a drop-up slides as a group and fades its rows; a preview's row clips and fades the glass row itself, not its holder. Glass on glass is fine (a button on a row blurs the row's own panel). The e2e check `glassUnderBreakingParents` holds every menu, drop-up, row and fade to it.
- **What I'm on keeps the controls up:** while the pointer rests on a control in the player, or a control has its menu open (Go live's, "…"'s, a drop-up), nothing fades; they fade 2.5 s after the pointer moves off them onto the picture.
- **Every panel is one piece of glass:** its sections sit on it, parted by a hairline (`--hairline` in `--panel-line`), never cut into separate pieces of glass.
- **Touch targets** are at least about 36 px (the switch keeps a 36 × 20 px target).

## Motion

| What                                                                                                                                     | Duration                                                                                                                | Easing                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Button hover and press                                                                                                                   | 120 ms (press moves 1 px down, 80 ms)                                                                                   | ease                                                                  |
| The round buttons' row back to the centre, once the pointer leaves                                                                       | 220 ms                                                                                                                  | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| Slider knob growing                                                                                                                      | 120 ms                                                                                                                  | —                                                                     |
| Switch knob                                                                                                                              | 180 ms                                                                                                                  | ease                                                                  |
| Stage dots                                                                                                                               | 180 ms                                                                                                                  | ease                                                                  |
| Dropdown unroll and roll back                                                                                                            | 260 ms, by its height                                                                                                   | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| The header's search unrolling from the magnifier and rolling back                                                                        | 260 ms, by its width, its right end fixed                                                                               | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| The settings panel coming in and going out (over the cog: a fade and a 6 px rise)                                                        | 140 ms fade, 180 ms rise                                                                                                | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| The toast coming in and going out (a fade and a 6 px drop), and how long it stays                                                        | 160 ms fade, 200 ms drop; stays 3 s                                                                                     | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| The settings' tab marker; a segmented control's pill                                                                                     | 200 ms                                                                                                                  | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| A drop-up: the pause before it unrolls                                                                                                   | 120 ms resting on the button                                                                                            | —                                                                     |
| …its fade and 6 px slide up                                                                                                              | 140 ms and 180 ms; a slip outside shorter than 300 ms doesn't close it                                                  | ease, `cubic-bezier(0.2, 0.8, 0.2, 1)`                                |
| A sound's slider unrolling over its button: resting the mouse on it                                                                      | after 120 ms at rest; closes after 4 s untouched                                                                        | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| The talking cue lighting and going out (a voice, my mic, a preview's ring)                                                               | at once, out 0.25 s after the sound stops (no fade)                                                                     | —                                                                     |
| A small preview's row unrolling from its preview and rolling back into it; moving to another preview, one rolls back as the next unrolls | 260 ms (`--unroll`), fading in 200 ms                                                                                   | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| The row's slider unrolling after its buttons, and rolling back                                                                           | 300 ms; 240 ms back                                                                                                     | `cubic-bezier(0.2, 0.8, 0.2, 1)`; `cubic-bezier(0.4, 0, 0.2, 1)` back |
| Switching the row's slider to the other sound: the old bar shrinks to the left, the new one grows from it, the icons crossfading         | 220 ms shrink; 260 ms grow, 120 ms later                                                                                | `cubic-bezier(0.4, 0, 0.2, 1)`; `cubic-bezier(0.2, 0.8, 0.2, 1)`      |
| A stacked preview's swap: the picture behind comes forward                                                                               | 360 ms                                                                                                                  | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| The buttons rising above the open streams row, and settling back                                                                         | 280 ms, with the row                                                                                                    | ease                                                                  |
| A picker's chevron turning                                                                                                               | 200 ms                                                                                                                  | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| The cue: a control pointed at (a sharp red border pulsing in place, with a slight glow)                                                  | two 1 s pulses, then lit until the next press; still with reduced motion                                                | ease-in-out                                                           |
| A list unrolling from its pill, its options fading in by their distance (40 ms apart), and rolling back                                  | 220 ms; 150 ms back                                                                                                     | `cubic-bezier(0.2, 0.8, 0.2, 1)`; ease-in back                        |
| The soft light behind an option pointed at                                                                                               | 160 ms                                                                                                                  | ease                                                                  |
| The empty stage's grid sliding toward us, one cell at a time, without end                                                                | one cell every 3.2 s, transform only; still with reduced motion                                                         | linear                                                                |
| The empty stage's neon corner flickering: a double blink, a single drop, a long stutter, each straight back on                           | an 11 s rhythm, each change tens of ms, opacity only; lit and still with reduced motion                                 | `cubic-bezier(0.4, 0, 0.2, 1)`                                        |
| Go live's halo breathing on the empty stage                                                                                              | 3 s, opacity only; still with reduced motion                                                                            | `cubic-bezier(0.4, 0, 0.2, 1)`                                        |
| The empty stage's scene shifting a few px away from the pointer                                                                          | 900 ms, transform only; none with reduced motion                                                                        | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| The small view's buttons fading                                                                                                          | 250 ms                                                                                                                  | ease                                                                  |
| The small view folding into its corner button (its box onto the button)                                                                  | 220 ms, transform only; none with reduced motion                                                                        | `cubic-bezier(0.2, 0.8, 0.2, 1)`                                      |
| The controls gliding with the picture when its shape changes (their layer's width and height, with the view's)                           | 350 ms; none with reduced motion                                                                                        | ease                                                                  |
| The stage resizing to a new picture                                                                                                      | 350 ms                                                                                                                  | ease                                                                  |
| Controls over a playing stream                                                                                                           | fade after about 2.5 s without a touch or mouse move; back on any mouse move or press on the stage; a heard voice stays | 250 ms fade                                                           |
| The ambilight following the picture                                                                                                      | 120 ms time constant, with the screen's refresh (at most 60 a second)                                                   | —                                                                     |
| The mark's hover animation                                                                                                               | about 3 s, once                                                                                                         | —                                                                     |

- **Panels never clip, fade or filter** while they move: that would stop their blur. They unroll by their height.
- **What you can click has its place; nothing is ever held** (ADR-0103): the UI moves as it needs to: a change of its container (the window, the picture's shape, fullscreen) and the intended movement of your own action (opening, closing, expanding, swapping) move things freely. What a click acts on never moves by accident, and that's done by layout, never by freezing a group under the pointer: a slot that's always there (my row's four buttons), a line with a fixed height (the info row's meta line), growing away from the pointer (a drop-up up, a slider away from its button), anchoring to a stable slot (a preview's row follows its preview's slot, not the picture a swap bounces), entering at the far end (a new preview arrives away from the seats). Prefer not to move; never freeze.
- **With reduced motion**, every animation and transition is cut to nothing (a global rule), the mark doesn't play and the ambilight updates every 500 ms. A round button that comes or goes still never moves the one clicked: its place is kept by layout.

## Tokens

Every value the CSS uses has a name in `app/src/shared/styles/tokens.css`, and no other CSS file writes a value of its own: a colour, a size, a duration, an easing, a layer or a window size written anywhere else is a finding of the code check ([Architecture](architecture.md#the-checks)). So changing a gap or a shade is one line, and two places meant to match can't drift apart.

- **Sizes are in rem,** 16 px at the browser's default text size, so the whole interface follows the reader's text-size setting: at 20 px everything is 1.25 times larger. Only the hairlines (`--hairline`, a one-pixel line, and `--hairline-1-5`, the crop window's edge) stay in px. The tables give each size in px at the default.
- **Names:** small spacing (padding, gaps, offsets, shadow distances) is one scale numbered as px ÷ 4 (`--space-3` is 12 px); small sizes, corners, lines and blurs have their own such scales; anything with a role is named for it (`--control-md`, `--card-width`, `--info-row`); colours by family and strength (`--white-10` is white at 10%); durations by their milliseconds; layers and window sizes by what they are. Equal values share one name.
- **Proportions are tokens too:** a share of the window (`--vw-6`), of a box (`--box-width`, `--cqw-20`) or a line's length in characters (`--measure-42`); so is a colour mixed from tokens (`--live-45`). Only `%` and `fr`, which share out a layout, are written as they are.
- **The pages before the room have their own family, `--entry-*`** (#295): the next version's colours, type, sizes, blurs and timings, kept apart from the room's so neither can drift into the other; `--entry-zoom` grows them in steps with the window.
- **Zero isn't a value:** it's written `0` (or `0s` where CSS needs a unit).
- **A new value is a design decision:** it needs an approved draft, then it lands in `tokens.css` and here. A value only one component uses still goes in `tokens.css`.

The colours above, the type scale and the fonts are tokens too. The rest:

**Shades: each colour family at the strengths the app uses (white-10 is white at 10%).**

`--accent-00` rgba(239, 75, 75, 0) · `--accent-35` rgba(239, 75, 75, 0.35) · `--accent-40` rgba(239, 75, 75, 0.4) · `--accent-45` rgba(239, 75, 75, 0.45) · `--accent-70` rgba(239, 75, 75, 0.7) · `--accent-95` rgba(239, 75, 75, 0.95) · `--accent-light` #f36a6a · `--black` #000000 · `--black-35` rgba(0, 0, 0, 0.35) · `--black-40` rgba(0, 0, 0, 0.4) · `--black-45` rgba(0, 0, 0, 0.45) · `--black-50` rgba(0, 0, 0, 0.5) · `--green-18` rgba(22, 163, 74, 0.18) · `--green-25` rgba(22, 163, 74, 0.25) · `--green-30` rgba(22, 163, 74, 0.3) · `--green-35` rgba(22, 163, 74, 0.35) · `--green-45` rgba(22, 163, 74, 0.45) · `--green-60` rgba(22, 163, 74, 0.6) · `--green-light-85` rgba(43, 205, 104, 0.85) · `--green-lighter` #45e087 · `--grey-7` #070708 · `--grey-7-70` rgba(7, 7, 8, 0.7) · `--grey-15` #0f0f11 · `--grey-22-90` rgba(22, 22, 23, 0.9) · `--grey-31` #1f1f1f · `--grey-40-85` rgba(40, 40, 44, 0.85) · `--grey-58` #3a3a3d · `--grey-189` #bdbdc0 · `--grey-202` #cacacd · `--grey-208` #d0d0d3 · `--text-shade-06` rgba(235, 235, 236, 0.06) · `--text-shade-14` rgba(235, 235, 236, 0.14) · `--text-shade-16` rgba(235, 235, 236, 0.16) · `--text-shade-22` rgba(235, 235, 236, 0.22) · `--text-shade-28` rgba(235, 235, 236, 0.28) · `--text-shade-35` rgba(235, 235, 236, 0.35) · `--text-shade-40` rgba(235, 235, 236, 0.4) · `--text-shade-82` rgba(235, 235, 236, 0.82) · `--white` #ffffff · `--white-00` rgba(255, 255, 255, 0) · `--white-04` rgba(255, 255, 255, 0.04) · `--white-05` rgba(255, 255, 255, 0.05) · `--white-06` rgba(255, 255, 255, 0.06) · `--white-10` rgba(255, 255, 255, 0.1) · `--white-18` rgba(255, 255, 255, 0.18) · `--white-22` rgba(255, 255, 255, 0.22) · `--white-40` rgba(255, 255, 255, 0.4)

**Mixed shades: a colour token mixed with clear or with another token (live-45 is LIVE's red at 45%).**

`--accent-12` color-mix(in srgb, var(--accent) 12%, transparent) · `--accent-18` color-mix(in srgb, var(--accent) 18%, transparent) · `--live-10` color-mix(in srgb, var(--live) 10%, transparent) · `--live-12` color-mix(in srgb, var(--live) 12%, transparent) · `--live-45` color-mix(in srgb, var(--live) 45%, transparent) · `--live-55` color-mix(in srgb, var(--live) 55%, transparent) · `--live-on-surface-18` color-mix(in srgb, var(--live) 18%, var(--surface)) · `--warn-55` color-mix(in srgb, var(--warn) 55%, transparent)

**Proportions: a share of the window (vw, vh, vmin), of the box a rule sits in (cqw, cqh), or a line's length in characters (measure-36 is 36 characters). They follow what they measure, not the text size.**

`--box-height` 100cqh · `--box-width` 100cqw · `--cqw-20` 20cqw · `--measure-34` 34ch · `--measure-42` 42ch · `--vh-56` 56vh · `--vw-6` 6vw · `--vw-92` 92vw · `--window-height` 100dvh

**Spacing: padding, gaps, offsets and shadow distances, numbered as px ÷ 4 (--space-3 is 12 px).**

`--space-0-25` 1 px · `--space-0-375` 1.5 px · `--space-0-5` 2 px · `--space-0-75` 3 px · `--space-1` 4 px · `--space-1-125` 4.5 px · `--space-1-25` 5 px · `--space-1-375` 5.5 px · `--space-1-5` 6 px · `--space-1-625` 6.5 px · `--space-1-75` 7 px · `--space-2` 8 px · `--space-2-25` 9 px · `--space-2-5` 10 px · `--space-2-75` 11 px · `--space-3` 12 px · `--space-3-5` 14 px · `--space-4` 16 px · `--space-4-25` 17 px · `--space-4-5` 18 px · `--space-5` 20 px · `--space-5-5` 22 px · `--space-6` 24 px · `--space-7` 28 px · `--space-7-5` 30 px · `--space-8` 32 px · `--space-8-5` 34 px · `--space-10` 40 px · `--space-12` 48 px · `--space-14` 56 px · `--space-16` 64 px · `--space-18` 72 px · `--space-offscreen` 9999 px

**Small sizes (icons, dots, bars), numbered as px ÷ 4.**

`--size-0-5` 2 px · `--size-0-75` 3 px · `--size-1` 4 px · `--size-1-5` 6 px · `--size-2` 8 px · `--size-2-5` 10 px · `--size-2-75` 11 px · `--size-3` 12 px · `--size-3-5` 14 px · `--size-3-75` 15 px · `--size-4` 16 px · `--size-4-25` 17 px · `--size-4-5` 18 px · `--size-5` 20 px · `--size-5-5` 22 px · `--size-6` 24 px · `--size-6-5` 26 px · `--size-7` 28 px · `--size-7-5` 30 px · `--size-8` 32 px

**Things with a role.**

| Token                   | rem      | px                                                       |
| ----------------------- | -------- | -------------------------------------------------------- |
| `--admin-width`         | 62.5rem  | 1000 px                                                  |
| `--also-live-width`     | 17.5rem  | 280 px                                                   |
| `--art-width`           | 9.375rem | 150 px                                                   |
| `--avatar-big`          | 3.25rem  | 52 px                                                    |
| `--card-width`          | 27.5rem  | 440 px                                                   |
| `--control-2xl`         | 2.75rem  | 44 px                                                    |
| `--control-3xl`         | 3rem     | 48 px                                                    |
| `--control-lg`          | 2.375rem | 38 px                                                    |
| `--control-md`          | 2.25rem  | 36 px                                                    |
| `--control-sm`          | 2.125rem | 34 px                                                    |
| `--control-xl`          | 2.5rem   | 40 px                                                    |
| `--dropdown-width`      | 21.25rem | 340 px                                                   |
| `--dropup-width`        | 14.25rem | 228 px                                                   |
| `--error-width`         | 32.5rem  | 520 px                                                   |
| `--header-height`       | 3.75rem  | 60 px                                                    |
| `--info-row`            | 6.5rem   | 104 px                                                   |
| `--info-row-tall`       | 10.5rem  | 168 px                                                   |
| `--mic-hear-width`      | 4rem     | 64 px                                                    |
| `--name-width`          | 20ch     | about 20 characters of the name's own font: a name's cap |
| `--preview-width`       | 12.5rem  | 200 px                                                   |
| `--seat-offer-width`    | 25rem    | 400 px                                                   |
| `--settings-min-height` | 15rem    | 240 px                                                   |
| `--settings-width`      | 17.5rem  | 280 px                                                   |
| `--settings-width-wide` | 20rem    | 320 px                                                   |
| `--strip-item`          | 8rem     | 128 px                                                   |
| `--textarea-height`     | 5.25rem  | 84 px                                                    |
| `--toast-width`         | 22.5rem  | 360 px                                                   |
| `--tooltip-width`       | 16.25rem | 260 px                                                   |
| `--viewer-menu-width`   | 13.75rem | 220 px                                                   |
| `--volume-height`       | 7.5rem   | 120 px                                                   |
| `--volume-width`        | 5.75rem  | 92 px                                                    |

**Corners, numbered as px ÷ 4, and the pill.**

`--radius-0-5` 2 px · `--radius-1` 4 px · `--radius-1-25` 5 px · `--radius-1-5` 6 px · `--radius-2` 8 px · `--radius-2-25` 9 px · `--radius-2-5` 10 px · `--radius-3` 12 px · `--radius-3-5` 14 px · `--radius-4` 16 px · `--radius-4-5` 18 px · `--radius-5` 20 px · `--radius-pill` 999 px

**Lines: the hairline stays one pixel; thicker lines and outline gaps are numbered as px ÷ 4.**

`--border-0-375` 1.5 px · `--border-0-5` 2 px · `--border-1` 4 px · `--hairline` 1px · `--hairline-1-5` 1.5px

**Blurs, numbered as px ÷ 4.**

`--blur-0-5` 2 px · `--blur-1` 4 px · `--blur-2` 8 px · `--blur-5-5` 22 px · `--blur-8` 32 px

**Text sizes beyond the scale above, named by their px; letter spacing in hundredths of an em.**

`--text-11` 11 px · `--text-13-5` 13.5 px · `--text-14` 14 px · `--text-23-2` 23.2 px · `--text-28` 28 px · `--text-inherit` 1em · `--tracking-1` 0.01em · `--tracking-2` 0.02em · `--tracking-6` 0.06em · `--tracking-8` 0.08em · `--tracking-10` 0.1em

**Durations, in milliseconds (--duration-120 is 120 ms).**

`--duration-0-01` 0.01ms · `--duration-30` 30ms · `--duration-40` 40ms · `--duration-80` 80ms · `--duration-90` 90ms · `--duration-100` 100ms · `--duration-120` 120ms · `--duration-140` 140ms · `--duration-150` 150ms · `--duration-160` 160ms · `--duration-180` 180ms · `--duration-200` 200ms · `--duration-220` 220ms · `--duration-240` 240ms · `--duration-250` 250ms · `--duration-260` 260ms · `--duration-280` 280ms · `--duration-300` 300ms · `--duration-350` 350ms · `--duration-360` 360ms · `--duration-500` 500ms · `--duration-800` 800ms · `--duration-900` 900ms · `--duration-1000` 1000ms · `--duration-1600` 1600ms · `--duration-2000` 2000ms

**Easings.**

`--ease-out` cubic-bezier(0.2, 0.8, 0.2, 1) · `--ease-standard` cubic-bezier(0.4, 0, 0.2, 1) · `--ease-glide` cubic-bezier(0.2, 0.7, 0.2, 1) (a layer's bar gliding between its shapes, its titles crossing)

**Layers, back to front: what sits over what.**

`--layer-behind` -1 · `--layer-raised` 1 · `--layer-over` 2 · `--layer-popup` 5 · `--layer-panel` 6 · `--layer-menu` 8 · `--layer-overlay` 10 · `--layer-bars` 20 · `--layer-thumb` 21 · `--layer-error` 25 · `--layer-dropdown` 30 · `--layer-tray` 40 · `--layer-tooltip` 60

**Window and box sizes**, named with `@custom-media` and used as `@media (--narrow)` or `@container (--tiny)`:

`--short` max-height 20rem (320 px) · `--tiny` max-width 22.4375rem (359 px) · `--compact` max-width 40rem (640 px) · `--narrow` max-width 47.5rem (760 px) · `--entry-step-1` to `--entry-step-4`, the steps the pages before the room grow by (from 1440 × 810 to 1920 × 1080, both ways at once)

## Controls

### Round buttons

![My own stream's round buttons: my screen, camera, mic and settings](images/design/round-buttons.png)

**Controls by owner** (a rule for every control): over **someone else's stream**, the left corner is what I hear from them and the right corner is me ([below](#what-i-hear-and-go-live)), nothing of mine in the middle; over **my own stream**, my controls in the middle. A control goes on the side of whoever it belongs to. **A mic icon always means my mic**; someone else's voice is a speaking head.

- **One round button, one base** (`IconButton`, `variant="round"`), for every icon-only button on the stage: dark frosted glass (`rgba(10, 10, 11, 0.72)`, blur 8 px, shadow `0 4px 16px` black at 35%), lighter when pointed at, one red ring for the keyboard, 45% when unavailable, red while on. Only the icon and the size change; a button's own state (an open slider's ring, a voice's green icon) is drawn on top of the base, never instead of it. **The talking cue is the base's own** (`data-cue="talking"`): the green tube on its border with its glow inside and out, drawn once on a layer of the button and switched on or off, never faded; every round button that says someone is talking wears exactly it (a voice I hear).
- **Two sizes:** **L 48** (a 20 px icon) for **my own buttons** (my screen, camera, mic and settings, over my stream); **M 34** (a 16 px icon) for **every other one**: the sounds I hear, the fullscreen button, the small view's swap and hide and its corner button, "…", a preview's row.
- **My buttons:** L circles in a row, 10 px apart, centred on my picture while they fit clear of the fullscreen button on both sides; **on a picture too narrow for that, beside the fullscreen button**, as far from it as they are apart; **narrower still, compact: M, 6 px apart** (also on a stage narrower than 360 px). Nothing of mine ever folds into "…" (a "…" holding only the settings would take the cog's room), and no button ever lies over the fullscreen button: a picture too narrow even for M beside it has the row reach past its left edge. Every button of the stage, the sounds, Go live and the fullscreen button included, shares one centre line.
- **One state system, on every round button:** **sending** (your screen, your camera) is a red pill (`--accent`) with the plain icon in deep red (`--accent-ink`); **off** is dark glass with the crossed icon in white; **unavailable** is 45% opacity, with the reason in the tooltip. Red means live (and, elsewhere, the brand and [the cue](#rules-for-new-work)).
- **The icons** (`shared/components/icon`, `<Icon name="…" />`, every drawing in `shared/constants/icons.constants.ts`): the screen is a crossed monitor while you're not sharing, and shows **a screen with an arrow up** while it's pointed at or focused, so it says what a click does (not while it's unavailable); while you share, the plain monitor. The camera is crossed while off, plain while on. My mic is crossed while off, plain and red while my voice is on; it carries no speaking cue: while my voice is sent, [my face](#avatars-and-live) says so, and [my own preview](#on-the-stage) while I watch someone else. Settings is **a cog with teeth**.
- **Order**, centred at the bottom of my own stream: screen, camera, mic, settings. They show only on my stream (my tile, or the stage once I start a stream, which opens mine).
- **Plain on/off buttons, no arrows.** A click starts or stops; what you send is set in the [settings panel](#the-settings-panel), and while a stream is live, resting the mouse on its button unrolls its [drop-up](#drop-ups). With a mouse, a live button shows its drop-up instead of a tooltip.
- **Hover:** the glass lightens to `rgba(40, 40, 44, 0.85)` in 120 ms (only with a mouse); a red button and an unavailable one don't change. **Focus** draws one red ring around it.
- **Which ones:** on my stream, my screen and camera, my mic, and the cog. In a browser that can't share a screen, the screen button is **greyed out**, not hidden: faded, its crossed icon, and "This browser can't share a screen" as its description. In fullscreen they come along, and any error from starting is drawn over the player.
- **Unavailable** (a full room, no screen): 45% opacity, with the reason in the tooltip.
- **A button that opens a panel never also changes a setting** (the cog only opens the settings).
- **Never moving what you clicked:** while a mouse pointer rests on the row, the button under it stays exactly where it is when the row changes width; once the pointer leaves, the row glides back to the centre in 220 ms.
- They fade with the rest of the controls while a stream plays, and come back on any move.

### Action pills and label pills

- **An action pill** (`ActionPill`) is a button with words, round at both ends: **M 34** over a stream and on the empty stage (Go live). Two fills for a call: **glass** (the round buttons' base) and **red** (a call that stands out, `--accent`: Unmute). An icon or the [live dot](#avatars-and-live) comes first. Unavailable: 45%, saying why, like a round button.
- **A small button with words is the dark pill** (a rule for the whole app): `ActionPill`'s **dark** fill, the chosen segment's pill (`--sel-bg`, its shadow, lighter when pointed at), white semibold words, one size per place: **S 30** in the drop-up's glass row (Change over the video) and **XS 26** in a panel (Change in the settings' window row, Test beside the mic's level). **On** (pressed, Test while it plays) it's white with dark words. Never a round button with words. (Change: [the settings' Screen tab](#the-settings-panel); Test: [the Voice tab](#the-settings-panel).)
- **A label pill** (`LabelPill`) names what a picture shows or says something about it (a preview's name, "Rafa", with its kind, "Screen", a label of its own in the picture's top-left corner; the camera preview's "Only you see this"): **22 px** glass, 500 weight, a face or an icon first when it names someone, words alone otherwise. It isn't a button: the picture under it is. **Any label over a picture is one.**
- **A status or a role is a label pill too**, in red: **soft** (the accent's tint, red semibold words) for a status on a page, at the page's size (**M**): "Waiting for approval", its [live dot](#avatars-and-live) beating first; **solid** (the accent, deep-red words) for a role in a row (**S**): "Admin". Never a pill of its own.

### What I hear, and Go live

![Over someone else's stream: what I hear at the left, Go live at the right](images/design/viewer-bar.png)

`features/room/components/stage-controls/stage-viewer-bar`: the corners over someone else's stream.

- **M 34** round buttons, as small as the fullscreen button, so the picture stays the subject. The left corner is level with the fullscreen button; the right corner sits just left of it.
- **At the left, what I hear from them, each sound its own button in a fixed place:** their screen's sound (a speaker), then their voice (a speaking head). A sound that isn't there is greyed in its place (45%, its reason in the tooltip: "No sound in this stream", "Marina's mic is off"), and a click says it in the [toast](#notifications-and-status), as in a preview's row. A volume of 0 shows as off, like a muted sound.
- **A tap or click mutes and unmutes that one sound** (crossed while muted, pressed for screen readers). **Resting the mouse on it (120 ms) unrolls its own slider** over it ([the slider](#sliders), upright); Tab opens it, Enter mutes. Moving a slider also unmutes; it closes after 4 s without a touch, a press outside, or as soon as a tooltip or a drop-up shows elsewhere ([one floating thing at a time](#drop-ups)).
- **One switch per sound, following the person** (everywhere: the stage and the previews): each person's sound and voice keep their own on/off and volume while I'm in the room. Until I touch it, a person is heard while on the stage and off while small; once I touch it, my choice stays, small or big. The volumes I set last are the start for the next person.
- **While the browser holds the room's sound back** (no click on the page yet), a red [action pill](#action-pills-and-label-pills) **"Click to unmute"** (the crossed speaker, M) takes the sounds' place at the left, pointed at by [the cue](#rules-for-new-work); the screen's sound and the voice aren't there meanwhile: **one or the other, never both**. Any click or key on the page starts every sound; the pill goes and the sounds are back in its place, for the visit. It never fades with the controls and never folds into "…" (the fold counts it in the sounds' place). As on YouTube and Twitch: a page plays no sound before the person's first click.

![Click to unmute in the sounds' place, while the browser holds the sound](images/design/unmute.png)

- **A heard voice never fades:** when the controls fade, the voice button of the person on the stage stays, alone in the bottom-left corner (the sound beside it folds away), so its speaking cue still shows; above the streams row when that's open. Muted or off, it fades with the rest. While faded it's a light, not a button: a tap brings the controls back.

![A sound's own slider, over its button](images/design/hear-slider.png) ![Go live's menu](images/design/go-live.png)

- **On a picture too narrow for the whole bar, it folds into "…"**, a step at a time: the settings (with nobody live), then Go live, then their screen's sound and their voice **together**, so neither is left alone in the bar. **Never folded:** fullscreen, my mic, my screen and camera. "…" is an M round button (three solid dots) at the right of the bar, before fullscreen; while I'm live, the bar on a narrow picture is my mic, "…" and fullscreen.
- **"…"'s menu** is the bar's one menu box (Go live's, `StageBarMenu`), **centred on the picture**, reaching past both sides equally on a narrow one (Go live's own menu ends at its button). It holds what folded, each still working: Go live's rows (the ways to start, the settings) and **each folded sound on the menu rows' grid**: its icon in the rows' icon column (crossed while muted; a click mutes or unmutes; faded when it can't be heard) and the white slider lying down where the rows' words start. **The slider is always there**, disabled while the sound is muted or can't be heard. The settings, when they came from "…", open over it.

!["…" open on a narrow picture: Go live's rows and both sounds with their sliders](images/design/more-menu.png)

- **At the right, me:** my mic while I'm live (off by default, red while on); while I'm not, a **Go live** [action pill](#action-pills-and-label-pills) (M, glass, the live dot first) whose menu offers my screen, my camera and the settings. Greyed where they can't start, saying why (a browser that can't share a screen; "6 streams are live" in a full room). The settings opened from it open over it.
- **Who's talking:** the voice button lights while I hear the person: the round button's [talking cue](#round-buttons), a slim green neon tube (1 px, `#2bcd68` at 85%) with a soft glow inside and out (`#16a34a`), and its icon brighter green (`#45e087`); silent, the plain button with the icon at 42%; voice off or muted (by them, or by me), the crossed icon, faded, never lit. **On or off, from the sound itself:** any voice heard, at any volume, lights it whole at once; nothing heard is absolute zero. It goes out a short hold (0.25 s) after the sound stops, so it doesn't strobe between words, and never fades; reduced motion changes nothing. It's measured in my browser, from what plays, so what I see is what I hear. My own stream never shows it: my speaking shows on [my face](#avatars-and-live), not on my mic.

![The voice lit while Marina speaks](images/design/talking.png)

### Segmented controls

`shared/components/segmented`: every choice between a few options (Quality, Mode) is one, real radios drawn as a track.

- A light translucent **track** as tall as the panel's controls, and **one dark pill** (`--sel-bg`, a 1 px inner line, `--sel-shadow`) that slides under the chosen option in 200 ms.
- An option pointed at gets **a soft light that fades only sideways** (white at 6% in the middle, nothing at its ends, the track's full height), fading in 160 ms, and its text goes from muted to white. **The chosen option doesn't react**: it's already chosen.
- Plain labels ("Smooth", "Sharp"), with what each does in its tooltip. A radio group: the arrow keys move the choice, with one tab stop.
- **Every option is at least 40 px wide**, so a short label (the banner editor's 1, 2, 3) gets the room of a word.

### Pickers

`shared/components/picker`: every choice from a list (which camera) is one, in any panel or over the video.

- **Closed:** a pill as tall as the other controls, the chosen option and a small chevron.
- **Open, it's one box with its pill:** the pill grows into the list with **no gap and no separate floating box**, in the pill's own colour. **The chosen option stays in the pill and isn't repeated**; the others follow in rows as tall as the pill, their text lined up with the pill's.
- **Every list floats:** nothing moves when one opens. **In a panel** it opens down over the controls under it, in the pill's own see-through colour: what's **right behind it is hidden** while it's open, so through it shows only the panel's frosted glass (a blur can't be told to skip what's under it), and what's **just under its bottom edge fades back in over 30 px**, starting 4 px below it, nearly invisible near the list (8% halfway, 35% at three quarters) and fully there at 30 px. Nothing else hides. **Over the video, it grows upward** in the pill's glass, never taller than the room above it, and **opens at the pill's end**: the option nearest the pill whole, the half-shown one at the top.
- **One width, whatever the names:** the pill and its list are always as wide as the picker's box; a name too long for it ends in "…" on one line, in the pill and in the list. **In the list, only a cut name has a tooltip**, saying it whole **beside the list** (to its right, or its left where the window has no room), level with its option, never over the pill; a whole name has none (screen readers read every name whole).
- **A long list has a scrollbar:** after three and a half options it scrolls, with the app's slim scrollbar (4 px, no arrows) inside the list, its track kept clear of the rounded corners. A row's hover light (white at 5%) stays inside its row, so a short list never scrolls.
- **It unrolls** from its pill (upward from a drop-up's) in 220 ms, each option fading in as the edge reaches it, the nearest first, and **rolls back** in 150 ms; with reduced motion it just appears and goes.

![The camera list open in the settings, floating, the controls under it fading back in](images/design/picker-open.png)

- The arrow keys move through it; Escape or a click outside closes it.
- **Cued** (from a live button, with the settings open), [the cue](#rules-for-new-work) goes round the pill and its open list together, over the list.

### The colour picker and the locks

![The banner editor's Colours: the dots on the cover, each colour's row with its locks, the dice](images/design/banner-editor.png)

- **Xovê's own colour picker** (`ColourPicker`, #291): a small card under the colour's swatch, with a saturation and brightness square, a hue bar, the hex code and 8 ready colours; Esc or a click outside closes it alone. The browser's own picker is never used.
- **A lock beside each thing it keeps** (`LockButton`, #291): a 24 px round lock right after what it keeps (a colour's circle, a slider's end); on a picture, behind its dot, sliding out to the dot's top right when pointed at and staying out while locked. Locked, it's white, and what it keeps can't be changed by hand.
- **A dice button says why it's off** (#291): the soft square tile (`IconButton` tile, 44 px), greyed with everything locked, its tooltip saying "Everything is kept. Unlock something to roll."

### Drop-ups

`shared/components/drop-up`: quick access to a live button's most used action, where the pointer already is. Any later quick action follows these rules.

- **One floating thing at a time** (with the [tooltips](#notifications-and-status)), the rule for everything that floats: what you open with a click or the keyboard replaces what's open. A mouse rest never closes what you opened: while a panel or menu is open, a drop-up, a sound's slider or a preview's row doesn't unroll on a rest. A drop-up opening on a rest closes any other drop-up, slider, row or tooltip at once, without its grace, and a tooltip showing elsewhere closes those too, never what you opened. What's inside another belongs to it and stays (a picker in a panel, a tooltip on a drop-up's own controls). A press outside or Escape closes it, and Escape returns the focus to its button. The settings panel stays pinned, open while the room is used. One exception to "a rest never closes what you opened": with the settings open, a rest on my live screen or camera button follows into the settings, closing a picker's list opened there first (the panel moves to that button's tab).
- **Resting the mouse on a live round button** unrolls one frosted pill above it, centred, after **120 ms**: the round buttons' glass, blur and shadow, **with no box around it**. It slides 6 px as a group while its rows fade, each its own glass (glass fades itself).
- **Moving up into it keeps it open** (the gap is bridged), and on into an open list inside it. It closes when the pointer leaves, its list with it, **also right after a click**; a slip outside shorter than **300 ms** doesn't close it. Keyboard focus opens it; a click's focus doesn't keep it open.
- **The button's own click still does what it always does** (stop the stream).
- **With the settings open, the gesture goes to the panel** instead: resting on a live button opens nothing over the button; the panel switches to that button's tab and **cues** the control (Change; the camera's picker, its list opened). The keyboard's focus doesn't move the panel. A rule for any later quick action: when a panel already shows the controls, the quick action goes there.
- **Screen:** what's shared ("A window", "A tab" or "Your whole screen") and **Change**. **Camera:** the camera's picker, growing upward. Their controls are 36 px tall, with 12 px text.
- **A control row has two looks** (`DropUpRow`), like the picker: **glass** over the video (the drop-up's, 36 px) and the **panel's light track** in a panel (the settings' window row, 30 px), what's shared on the left and Change at its end.

### The settings panel

![The settings over the cog on desktop, Screen tab](images/design/settings-popover.png)

The settings for what you send, from the cog on my own stream or, with nobody live, the cog in the stage's corner, or from Go live's menu (then over Go live).

- **Over the cog:** a popover **centred on the cog** (or on Go live), **10 px above the round buttons** (never behind them) and never past the player's sides; it fades in and rises 6 px. **Every tab has the same height**, the tallest one's, so switching tabs never moves the tabs under the pointer; at least 240 px, at most the room above the buttons (then it scrolls inside). Its width follows the player: a fifth of it, **280 to 320 px**. **Another stream taking the stage closes the settings:** they belong to the buttons they opened from. The ✕, the cog or Escape closes it.
- On the one [Panel](#the-panel). **One control height:** 30 px. **Each control's name** is a [Control label](#labels-by-space).
- **Tabs Screen, Camera and Voice**, on the shared [Tabs](#tabs), with the **live dot** on the tab of what you're sending. **Where a screen can't be shared, the Screen tab is greyed out**: it stays in its place, says why ("This browser can't share a screen"), and the panel opens on Camera.
- **Screen:** while you share, what's shared and **Change** (the dark pill, on the row's panel look) (and, when the screen has no sound, a line saying how to share it); while you don't, one line saying these are used next time. **No preview**: the stage and the browser's picker already show it. Then Quality and Mode.
- **Camera:** your camera's preview under its own **Preview** heading, like every other group, in Also live's [video frame](#rules-for-new-work), centred under it: **LIVE** while it's sent, **"Only you see this"**, a label pill, while it's off (the camera turns on for you alone while the tab is open). Like any app, the browser asks for the camera the first time; refused or missing, the preview's place says so, and how to allow it. Then the camera's picker, Quality and Mode.
- **Voice:** the **Microphone** picker; **Mic level**, one row: the sensitivity, a [threshold slider](#sliders) (sound under its line isn't sent) with my live level drawn in its track (faint under the line, green over it, when it's sent), and **Test**, the dark pill (XS) that plays my voice back to me for 5 s ("Stop · 5", counting down); the level and Test work once my voice is on (the mic is asked for only then), Test greyed until it is; then **Voice processing**, four [settings rows](#switch): echo cancellation, noise suppression and automatic volume (on), voice isolation (off, greyed where the browser can't). Applied at once, remembered.

![The Voice tab](images/design/voice-tab.png)

- **No field descriptions**, except where a setting needs a line to make sense. The body scrolls with the app's slim scrollbar, without arrows.
- **Panels open over the button that opened them** (a rule for the whole app): the settings over the cog, the volume over its button, the drop-ups over their live buttons. Nothing slides in from a side.

### Buttons

| Variant | Look                                                                                                                                  | Use                                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Primary | Red fill, deep-red text; lighter red (`#f36a6a`) on hover                                                                             | The one main action on a page ("Get Xovê", "Request access")                                                              |
| Ghost   | Transparent, muted text, a `--line` border; raised surface on hover                                                                   | Secondary actions                                                                                                         |
| Danger  | Transparent, red text and a red border at 55%                                                                                         | Removing a member, stopping                                                                                               |
| Soft    | A rounded square (10 px corners) of white at 8% (13% when pointed at), 34 px high, 13 px semibold words, an icon after or before them | Acts on a banner, a card or the header: + Add an account, Enter room, Leave a comment, a section's "…"; an image's Change |
| Quiet   | Muted words alone, 13 px, no box and no press; white and underlined when pointed at                                                   | A quiet way out or back ("Use another account")                                                                           |
| White   | White fill, dark words, a soft red ring (the accent at 14%, 3 px) when pointed at                                                     | Google's sign-in only, its "G" in Google's own colours: the one place outside the tokens                                  |

Two sizes: **md** (10 × 18 px padding, 15 px text) and **sm** (6 × 12 px, 13 px). Weight 600, `--radius-1-5`, 45% opacity when disabled. **Buttons are rounded squares** (#298): no new pill buttons; `pill` (round ends) stays only where a screen already has one. **A button that goes somewhere is a link with its look** (`to` in the app, `href` out of it): screen readers hear a link, the eye sees the button.

### Sliders

`shared/components/slider` (the `Slider`), white like a video player's: a **3 px track**, white up to the knob and `#ebebec` at 22% after, and a **12 px white knob** that grows to 14 px on hover or keyboard focus. Used for the ambilight's brightness, each sound's volume over the stage and on the phone's feed cards ([upright](#what-i-hear-and-go-live), in the stage's glass pill), and in a small preview's row ([across, after the buttons](#on-the-stage)). WebKit has no part for the filled side, so the `Slider` sets a `--fill` variable; Firefox uses `::-moz-range-progress`.

**An image's zoom is a full-width row** (`ProfileCropZoom`, #291, #298): a magnifier with a minus (one step out), the slider across the card, a magnifier with a plus (one step in), then the zoom in numbers in the mono face (from 100%; a small photo stops sooner, so the kept part is never under what the API keeps). The mouse wheel zooms anywhere on the editor, in proportion to the scroll. With no photo, the row is greyed. Both image editors use it.

**A threshold is a line, not a knob** (the `Slider`'s **threshold** variant): the mic's sensitivity is a slim upright white line (3 × 14 px, growing to 16 px) across the same slim track, the common mark for a threshold. **A level can be drawn in its track** (`level`, from 0 to 1): faint, and green once it's `sent`. Unavailable (its setting off), a slider is at 45%, like every control.

### Switch

A slim grey track (**36 × 12 px**, `#3a3a3d`) that looks the same off and on, and a **16 px knob** over its height but never past its ends: `#bdbdc0` when off, red when on, sliding in 180 ms. The ambilight's on/off and, for admins, the Admin view in my menu; the Voice tab's processing; Comments in the comments' menu.

**Settings rows** (every settings list, my menu's Ambilight included): the `Switch`'s own row, never restyled where it's used: **30 px** tall, the label on the panel's type scale (12 px, regular, white at 82%), never heavier or bigger than the panel's title; what a row does in its tooltip, not under it; the label 3 px inside its heading; the switch ending 12 px in from the column's edge, where a picker's arrow does.

**In a menu, with an icon** (#300; the comments' menu): the icon first, then the words, the switch at the row's end, in a [menu row](#menu-rows)'s type and room (17 px icon in the muted grey, 13.5 px medium words, 9 × 11 px inside, 9 px corners). The words name the thing ("Comments"), never the act, and never change; the icon shows the state: the plain icon while on, the same crossed while off (`comment`, `comment-off`), as mic and mic-off.

The sliders' rules stay one browser per rule, checked by `npm run check:styles` ([Testing](testing.md#the-style-check)).

### Tabs

`shared/components/tabs` (`Tabs`): **tabs are one shared block** (the settings' Screen, Camera and Voice, and any later panel with tabs).

- **A red marker** (`--accent`) slides under the chosen tab in 200 ms, centred on it; the chosen tab's words and icon in the text colour, the others muted, lit to the text colour when pointed at.
- **The [live dot](#avatars-and-live) (S)** at the top right of a tab's icon while what it sets is live.
- **Every tab's pane is as tall as the tallest**, so switching never moves the tabs; a pane that scrolls has the slim scrollbar.
- **Unusable, greyed in place** at 45%, its reason in its tooltip (and in a toast on a touch). The arrow keys move round them; only the chosen tab is a Tab-key stop.
- **Tabs in a pill** (`look="pill"`, #287): a drawer's header. The words in a rounded track of the panels' grey with a hairline, each tab as wide as its words, the chosen one filled (`--surface-raised`), no marker; a tab's count follows its words, quiet, in the numbers' type ("People 12").
- **Tabs in words** (`look="words"`, #291): words alone under a card's title, the chosen one white and underlined in white, the others muted; for what fills something (the banner editor's Colours and Image), set apart from the settings under them so they're not taken for one more.
- **Each its own height** (`fit="each"`, #291), in a card that should hug what it shows: a switch runs in **four steps**: the old pane fades out (120 ms), the content swaps, the card's height glides (220 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`), the new pane fades in (160 ms). A click mid-switch carries on from what's on screen; reduced motion makes it instant.

### Dropdown panels

![The activity list](images/design/panel-activity.png)

![My menu, with the switch and a slider](images/design/panel-account.png)

- On the [Panel](#the-panel): one piece of glass, its sections parted by a hairline. 340 px wide (the activity list: up to 440 px, under the bell).
- Open 8 px under their button; the activity list is **centred under the bell**, moved sideways only as far as it needs to **stay inside the window** (8 px from its edges), as every popup does; **one thing on screen at a time** (the [floating rule](#drop-ups)); they unroll by their height (260 ms).
- **Activity:** the latest events, each with its icon, what happened and when. **Account:** me and my connection, the ambilight's switch and brightness, Admin for admins, Sign out.

### Menu rows

![The Go live menu, on Menu rows](images/design/go-live.png)

`shared/components/menu-row` (`MenuRow`): **one action in a menu**, the same in every menu (my menu's Admin and Sign out, the Go live menu's three).

- **An icon, then the words:** the icon 17 px in the muted grey; the words 13.5 px, medium (500), in the text colour; 9 × 11 px inside, 9 px corners.
- **Pointed at or focused:** a faint white (6%) under it, and its icon brightens to the text colour. **Red is never a hover:** it stays for live and attention.
- **A link when it goes to a page** (Admin), a button otherwise. The menu gives it its role: `menuitem` in a menu, none in a dialog with other controls (my menu).
- **Can't be used now:** dimmed to 45%, its reason in its tooltip, and said in a toast on a click.

### Second lines and hovers

- **One grey for a second line:** what describes something under or beside its name (a role, a connection, what someone is doing or watching, "(you)", the seats and the queue lines) is `--text-muted`. The first line, the name, is the text colour.
- **A hover promises a click:** only what a click acts on lights up when pointed at. A list of people, or anything else to read, stays still.

### The panel

![The settings, on the Panel](images/design/settings-popover.png)

`shared/components/panel` (`Panel`, and `PanelSection` for its sections): **the one surface** that holds content, for the settings, the menus and the waiting room's card. A rule for the whole app: a new panel is this one.

- **Glass, 16 px corners:** the panel colour (`--panel`), a 1 px white border at 8%, and a backdrop **blurred 32 px** (`--panel-filter`, only a blur), and the colour at 70% does the dimming, light enough to see the room through it. Its quiet text is the glass's own grey (`--text-muted-glass`), so over a white stream it still measures 4.5 : 1, its main text 5.9 : 1; the style check holds the glass to that (the glass over white measured in the browser, `#59595a`).
- **A drawer is lighter:** the people drawer sits beside the stage, only over its light, never over a picture, so its glass is 45% (`--panel-drawer`), with its own quiet grey and amber (`--text-muted-drawer`, `--warn-drawer`). With a white page on the stage, the light behind it at its brightest, its words measure 4.4 : 1 and its quiet text 4.1 : 1; the style check holds it to 4 : 1 there (`#6c6c6d`, measured in the browser at 1920 × 1080). Over a normal stream it reads 10 : 1 and more.
- **One piece:** a menu's sections (`PanelSection`) sit on the one glass, a hairline before each but the first; they draw no glass of their own. A menu unrolls by its holder's height, which clips nothing the glass needs.
- **On a plain page it's the same panel,** nearly solid there, with nothing behind it to blur.
- What uses it places and moves it; the panel only draws itself.

### Counters by space

![Admin alone: its head, and its lists in soft cards with their counts](images/design/admin-page.png)

A number that changes takes the look of **its space**, and each space's look is its own: changing one never changes another.

- **On a control:** the number belongs to the control (the people button's "4"), in its words' size and weight.
- **A capacity:** a thin line filling in green with a soft green glow, and "x/y" beside it (the taken number bold), labelled for screen readers ("7 of 20 seats taken"): the people drawer's seats.
- **Beside a card's title:** the `CountChip`, a round chip centred with the title's words, neutral, **red only when it needs you** (requests waiting).

### Labels by space

![The Field: its label at the box's border](images/design/field.png)

- **Over a control in a panel:** the `ControlLabel`, 11 px capitals, muted (Quality, Mode, Camera).
- **Over a field in a form:** the `Field`'s label, 13 px, bright and semibold, **starting exactly at the box's border**; a quiet word after it ("(optional)") in muted. Its counter sits under the box, the form's button at the row's end.
- **Starting a part of a page:** a `SoftCard`'s title, 16 px in the display type, its count beside it and a quiet 13 px line under it saying what it holds.

### Readable text

- **Muted is the dimmest text, anywhere:** `--text-muted` on the page (6.9 : 1 on the ground), `--text-muted-glass` on panel glass (4.5 : 1 on the glass over white), `--text-muted-drawer` on a drawer (4 : 1 over the stage's light at its brightest). The dim grey is `--text-disabled`, only for a disabled control.
- **11 px is the smallest text.** An avatar's initial is part of its picture, not text.
- **The style check holds both:** 4.5 : 1 for the text colours (`--text`, `--text-muted`, `--accent`) on every surface, and for `--text`, `--text-muted-glass` and `--warn-glass` on the glass over white; 4 : 1 for `--text`, `--text-muted-drawer` and `--warn-drawer` on a drawer over the stage's light; no `font-size` under 11 px in any rule, and `--text-disabled` only in a disabled rule. Text uses those colours; a new text colour joins the check.

### Avatars and LIVE

- **Avatars** (the `Face` block): round, the person's photo or their hue with a white initial (`hsl(<hue> 42% 38%)`), weight 700; on the account's pages, a missing photo shows the initial in the accent.
- **On air:** a slim red ring (1.5 px) with a 1.5 px ground-coloured gap, outside the avatar in lists and **inside its edge** in the info row, so its outer edge stays the avatar's. **It glows outwards only** (`--accent-55`, 12 px), never inside the face: being live is why the face is ringed. **The ring is the one sign of live**: no screen or camera icons beside a person; it shows wherever their face does (the stage, a preview, the people drawer, their card).
- **My face while my voice is sent:** my own ring turns the speaking green at the same width (`--green-light-85`, its glow outwards, `--green-45`), on my big face under the stage while my stream is on it and on my row and card in the people drawer; red again in my silences and under my sensitivity line. On or off with my voice, never faded. My picture at the header's corner never has a ring. **Only mine:** someone else's talking is their voice button and their preview's ring, never their face; my mic button carries no speaking cue.

![My face lit while my voice is sent, beside my face live and silent](images/design/my-face-talking.png)

- **LIVE badge** (the `LiveBadge` block): "LIVE" in mono with a deep-red dot on red. Beside who's on the stage it's a small tag whose dot pulses; over my preview in the settings, a pill with a still dot.
- **The live dot** (the `LiveDot` block): one red dot with a soft red glow (`--accent-70`, 8 px), or grey with no glow (quiet: "Reconnecting"), in two sizes: **M 8 px** first on a pill (Go live) and **S 6 px** on a tab (the settings' tab of what you're sending). Still for something live; **beating** for something you wait for ("Waiting for approval"): down to 30% and back every 1.6 s, as LIVE's dot, still with reduced motion. Screen readers don't hear it: the words around it say it.
- **A person in a row** (the `PersonRow` block): their face at the place's size, the name (13 px semibold) and a quiet line under it (12 px, muted: an email, a role, what they're doing), then what ends the row (a time, a button, a badge, icons). My menu, the people drawer, request access's "Signed in as" (a quiet word above the name) and admin's requests and members. **Every list of people uses it.**

### On the stage

![The info row under the stage](images/design/info-row.png)

- **The info row:** on the left, who's on the stage (avatar with its ring, name in the display font, LIVE, what (" · voice" while their voice is on), how long); with nobody live, an empty circle where the photo goes, **"Nobody is sharing yet"**, and who's here. On the right, the other streams as **previews**, **the newest sharing first** (the longest beside the seats), so a stream that starts enters at the far end and never moves a preview already there; each with their name on a [label pill](#action-pills-and-label-pills) (their screen, or their camera when that's all they share), then **the seats**: a dashed box of the stream places' little screens (16 × 10 px, 2 px corners; six, three over three, by default: the environment sets how many), grey for an open place and red for each stream live with a steady red light under it, their count in words on hover ("… of 6 live"); gone when every place is live. When room runs short, the left gives way first, then the previews scroll with a slim scrollbar, and the box stays put; **however narrow the row, at least one whole preview shows** beside the seats (a 854 × 480 window included), the left giving way for it.
- **Previews can be heard:** each person's sound and voice have [one switch each](#what-i-hear-and-go-live), off at first while small; a preview I turn on plays at its own volume, as many as I like. A preview's sounds are downloaded only while I hear them.
- **Small pictures show their buttons only when asked:** pointing at a preview (128 px) opens its **row** outside the picture: the voice (a speaking head), the screen's sound, and a swap when they share a screen and a camera.
- **The row** floats under the preview, or above it where the window has no room under it (the side is chosen once, as it opens, with room for the slider); it's **exactly the picture's width**, centred on the picture (not on what peeks out behind it), and follows its preview. It wears the [panels' glass](#dropdown-panels) (16 px corners, its thin light border, the panels' shadow); its buttons are [round, M 34](#round-buttons), on the same glass as every other, **centred both ways**. **Resting on a button (120 ms) unrolls one slider after the buttons**, on the side away from the preview, so the buttons never move under the pointer; the row never changes width. The button whose slider is open has a soft 1 px ring. Moving to the other sound, the old bar shrinks to the left as the new one grows from it. The row stays while its slider is in use and while the pointer travels from the preview to it (250 ms); it closes a moment after the pointer leaves both, or on a press elsewhere. Moving to another preview, its row unrolls from it as the last one rolls back into its own.
- **A screen and a camera stack:** the other picture peeks out behind, at half opacity, filling its box (no black bar): from the top right. The swap trades them, the one behind coming forward (360 ms). **My own preview**, when I share both, has the swap alone: there's nothing of mine to hear.
- **Who's speaking, on a preview:** while I hear a person and they speak, their picture's ring lights in the voice button's green (1 px, `#2bcd68` at 85%, the same soft glow), with their row closed; with it open, the voice button lights instead; muted, nothing. It switches with the voice button, on or off, at the same moments, never faded. **My own preview** (while I'm live and watch someone else) lights the same way while my voice is sent: that's where I see I'm being heard while I watch.
- **One ring on the open preview:** the red hover ring stays while its row is open, drawn inside the picture so the strip's scrolling never clips it.
- **Even spacing:** 10 px between previews, and between the last one and the seats, with a peek counted in.

![A preview's row, its voice slider open](images/design/preview-row.png) ![A heard preview lit while Marina speaks](images/design/preview-ring.png)

- **The small view belongs to the picture:** it stays on the screen it's shown over, sized and placed from it, not from the stage's box, and never past its edge. The camera as a small window over the screen, **a quarter of the picture's width; on a narrower picture, 200 px (`--small-view-floor`), and on a picture 200 px wide or narrower, the picture's whole width**, so it stays big enough to watch; dragged or moved with the arrow keys, it moves **from where it shows** (a place made on a bigger picture is kept inside this one first, so no move is spent on room it can't use); only on a picture too narrow for its Swap and Hide (under 84 px) does it **fold by itself** into its corner button, without taking the focus (opened from there, it stays open for that picture). `--radius-1-5`, with two [M round buttons](#round-buttons), **Swap** and **Hide**, that fade with the controls. It **starts at the top right** (just under the top bar where one lies over the player), clear of the round buttons and the fullscreen button. It can be dragged, or moved with the arrow keys. Swapping also works on your own preview; the swap and the hide last for the visit only.
- **Hide folds it into a corner button:** one move (its box shrinking onto the button, 220 ms, `--ease-out`, transform only) into an M round button in the **picture's top-right corner**, with the picture-in-picture icon (both frames outlined). The button shows only while the small view is folded; nothing else moves. It opens the small view again where it was. The keyboard's focus follows: to the corner button on Hide, back to Hide on show. With reduced motion it folds at once. Its spoken name is "small view".

![The small view folded into its corner button](components/img/today/small-view-folded.webp)

- **The fullscreen button has one place:** the **bottom right** of the picture (its controls' layer, whatever the picture's shape), its centre level with the round buttons, to enter and to leave, over a stream and over the empty stage, so stopping the only stream in fullscreen never strands you there.

![The empty stage with its fullscreen button at the bottom right](images/design/stage-empty-fullscreen.png)

## Notifications and status

- **The bell** (the header's right side, between the search and the people): a header button, with a **red count** of the events not seen yet on its corner. A click opens the activity list under it; a live stream's event puts it on the stage.
- **Losing the connection** turns the bell **yellow** (`--warn`) until it's back. The account button's dot is green when connected.
- **Stage messages** (`StageNotice`): centred over the stage, a title in `--text-lg` and a line under it (up to 42 characters wide, `--text-sm`), with a 22 px spinner while something loads ("Loading Marina's screen…"). **"Loading…" only while a stream starts:** when someone stops sharing, the stage goes straight to its empty state or the next stream, with no notice between.
- **Times read in whole units passed, rounded down:** "now" under 45 s, then "1 min" up to 2 min, … "59 min", then "1 h" until 2 h (90 minutes is "1 h ago").
- **The seat offer:** when a seat frees up for someone in the queue, a dialog (the shared `Modal`, small: up to 400 px, `--radius-2-5`) offers it for 60 seconds, with the time running down.
- **The waiting room:** the place in the queue, in plain words, while the room is full.
- **The invite to set up a profile** (`room/room-profile-invite`): once, in the room, to a member who joined before profiles and has nothing of their own on theirs. A small window (the shared `Modal`, up to 400 px) shaped like a profile card: **the person's banner as friends see it now across its top**, fading into the card, **their picture centred on its foot**, their name and, **on its own line under it, their code** (mono, muted); then the heading, centred ("Set up your profile"), one line, and **what a profile holds as four dashed tiles, two by two**, each saying what's there now ("Just your initial", "Drawn from your code", "Empty"), dashed as a profile's empty sections are. **The answers share the card's width, the way in first and focused** ("Edit my profile", as the seat offer's Enter room); **Esc is "Not now"**, and a click on the dimmed room does nothing. Either answer is kept in the browser: it never comes back there.

  ![The invite to set up a profile, over the room](images/design/profile-invite.png)

- **Tooltips** (`shared/components/tooltip`, the app's only one; never the browser's own) say what a control does or why it can't be used, or a cut name or option whole (then sitting on that text with an arrow, and popping: [Rules](#rules-for-new-work)), with a mouse after a **120 ms** rest (then at once along a row, for 400 ms after one hides) or on the keyboard's focus; they go the moment the pointer leaves or presses. A finger on a touch screen gets none (a tap leaves a button "hovered"); a greyed-out control says why in the toast instead. The round buttons' look: near-black `#070708`, 12 px text, 6 px corners, at most 260 px wide, **floating on its own layer** 10 px above its control (below it where there's no room), never clipped, and **it follows its control** while shown (a button moving into fullscreen takes its tooltip with it). **One floating thing at a time:** a tooltip showing closes any other tooltip and whatever opened on a mouse rest, never what you opened; one on a drop-up's own controls belongs to it. Told to keep quiet (a live button, whose drop-up takes its place), it still describes its control for screen readers.
- **The toast** (`shared/components/toast`, shown with `toastStore.show`): a short message to the user, the app's one way to announce something briefly. The round buttons' glass (frosted, 8 px blur, their shadow), a pill up to 360 px wide and two lines, 13 px text, with the icon of what it's about (the control you touched, crossed out) and no alert sign. At the top centre of the player, **drawn over everything** (a profile popup or a panel over the player doesn't hide it). It fades in and drops 6 px, stays **3 s** and fades out by itself; one at a time, the newest replacing it; screen readers hear it once. Today it says why a greyed-out control can't be used when a finger or a pen touches it ("This browser can't share a screen", the full room), and that a profile code was copied. On a page outside the room (`Toast page`) it's fixed at the window's top centre.

![The app's tooltip over my mic](images/design/tooltip.png)

## Screens and layouts

### Which screen

Xovê is for computers: laptops and desktops get the app, in one layout (theater mode) that follows the window's size. **Phones and tablets** (any device whose main pointer is a finger; a laptop with a touch screen still counts as a computer) get [one screen](#phones-and-tablets-see-you-on-the-big-screen) on every page. How the app tells them apart is in [Architecture](architecture.md).

### The room: theater mode

![The room on a desktop](images/design/room-desktop.png)

- **Header** (see-through, full width): the wordmark on the left; **the search in the true middle**, always open (a field: "Find someone by name or code"; its results under it, under the heading "People", each with their code; a click, or Enter for the first, opens the full profile with no popup in between; Escape hides them, keeping the words); **the buttons on the right**, in order: the bell, the people (a pill with the count, lit while the people drawer is open) and my picture. The header's buttons are one glass, 40 px, the round buttons'.

  ![Find someone: a name's part and its results under "People"](images/design/header-search.png) ![Someone's profile from the stage's name, above its details](images/design/profile-popup.png)
  **Footer:** plain muted text, "Made by Hbrauveres", and white "Buy me a coffee" among muted links.

- **The stage is three layers**: its **box**, the column's full width, takes the moves and presses and holds the settings sheet, the menus and the messages; a **view** inside it holds the picture, in its own shape, as big as the box allows, centred, with no black bars and its light around it; and the **picture's layer**, the view's size and place, holds **every control over the stream: they sit on the picture, never on the dark around it**, in fullscreen too. A wider picture makes the box shorter; a taller one keeps it as tall as the room allows, the picture narrower in it, its controls with it. When the picture's shape changes (the sharer resizes their window) the controls glide with its edges, at its speed (0.35 s; at once with reduced motion): the one time they move. A move or a press anywhere on the box, the dark sides included, shows them. On a window taller than 16:9 (a vertical monitor), the box may take all the height above the info row, so portrait pictures fill it. Empty and loading stages are 16:9.
- **The ambilight** glows around the stage from the picture's edges, soft and slow.
- **The info row** under the stage is exactly as wide as the 16:9 box.
- **The people drawer** (#287) opens at the right, **beside the stage** (never over it): the stage's column narrows as the drawer's widens (220 ms), and the stage keeps its width (the column had room to spare at 1280 and 1920); it spans from under the header to the info row's foot, 20 rem wide (`--drawer-width`), 16 px from the stage, on the [Panel](#the-panel)'s glass. Folded, it leaves the page. **Its header is its tab switch** (People 12 \| Chat, [in a pill](#tabs)) with an **up arrow** at its right that folds it back into the people button; the button and Escape fold it too. A reload starts folded.
  - **People:** the seats ([a capacity](#counters-by-space), "12/20"), then past 8 people a search field, "Find a name", then the list in two sections, **On screen** (who's live, the stage's first) and **Watching** (me first, then by arrival), each headed in small capitals with its count; a section left empty by the search hides. Each person is a [person row](#avatars-and-live) with one line: what they share and for how long, or "Watching Rafa", "Watching you", "Hanging around". **The waiting line** ("Nobody is waiting for a seat.", or who waits, in amber) is pinned at the foot; only the list scrolls, fading at an edge with more.
  - **A row unfolds its card in place** (the shared Profile card), a click opening it and pointing only lighting it; **one at a time**. A change of shape runs **five steps**: the row fades out (100 ms), a blank moment (80 ms), the place's height glides (220 ms to grow, 180 ms to shrink), the card's words come in (120 ms; a row's, 100 ms); a switch folds the open card first, then unfolds the next. Once open, the list scrolls just enough to show the card whole. Its ✕, its top or Escape folds it (the focus back on the row); a second Escape folds the drawer. With reduced motion the steps keep their order without moving.
  - **Chat** says "The room's chat isn't available yet."

  ![The people drawer beside the stage](images/design/people-drawer.png) ![A person's card unfolded in the drawer](images/design/people-card.png)

![A tall picture: the box keeps the column's width, the controls on the picture](images/design/stage-tall-picture.png) ![The empty room on a desktop](images/design/room-empty-desktop.png)

**Nobody live, a synthwave stage:**

- **Viewfinder corners**, the screen's only frame: close to the stage's own edges (the stage's buttons sit inside the bottom-right one), plain grey (`--grey-90`), finer on small stages (18 px arms, 1.5 px). No glow round them.
- **The top right is a neon tube:** the red corner and a tight glow hugging its two strips where they meet, never a round light, over the grey corner. It flickers like a tube on its way out: lit, then a quick burst and straight back on, three kinds in an 11 s rhythm (a double blink, a single drop, a long stutter), each change tens of milliseconds. Never a slow fade or a breathing pulse. Off, the grey corner shows, like the other three.
- **The floor is a synthwave grid:** 1 px lines in the accent at 40%, in a gentle perspective, sliding toward us one cell every 3.2 s without end, fading into a thin red horizon (68% down) with a soft red haze. No sun, no mountains.
- **The eye of Xovê's mark** (the icon mark's ring and dot, no corners), very large and cut exactly in half by the horizon, as one flat near-black silhouette (`--grey-15-flat`), hidden at the line and appearing little by little upward. It never lights or moves.
- **One way to start, Go live**, the room's own [action pill](#action-pills-and-label-pills) (M, glass, the live dot first) and its menu (Share your screen, Turn on your camera, Settings), centred on the floor below the horizon; its menu opens upward, centred over it; on a tall stage it stays under the horizon, and on a shorter one it may cover the eye's lower part while it's open. No words on the stage: the pill says it. A screen the browser can't share is the menu's row, greyed, with its reason. The **settings** also stay in the stage's bottom-right corner beside fullscreen, as over a stream.
- **Go live's halo hugs it:** a thin red line right on its outside edge and a soft glow going outward from there, never under the pill (nothing shows through its glass) and never a ring standing off it; it breathes.
- **The scene shifts a touch with the pointer** (up to 10 px across and 6 px up and down, away from it, eased).
- **Nothing lights the wall:** the ambilight is only for a shared picture. **Nothing is redrawn while it runs:** every motion is a transform or an opacity, so the graphics card moves the layers; with reduced motion, nothing moves.

### Screens over the room

A profile and Admin never take you out of the room: opened from it, they are a **layer over it**, the room dimmed behind (a plain dim, no blur over a playing video), its sound and pictures going on and the call never dropped.

![My profile over the room](images/design/profile-layer.png) ![Admin over the room](images/design/admin-layer.png) ![My profile scrolled: the slim bar, the name in it, Xovê's scrollbar](images/design/profile-layer-scrolled.png)

- **The layer** fills the window but a margin, **at most 1200 px wide**, centred, so its words keep their proportions on a big screen. It scrolls inside its rounded corners, under **Xovê's own scrollbar drawn over the content** (below), so the banner runs to the layer's edge. A screen opened alone keeps its words in the same column, its banner from edge to edge, the page under the same scrollbar. The layer has its own ground, rounded corners and a shadow.
- **Its bar** (#299): at the top of the page it **floats**, 16 px in from the layer's edges, 56 px tall, 14 px corners, glass (`rgb(12 12 14 / .55)`, a 1 px edge of white at 6%, a 10 px blur over the still banner only). **Scrolled at all, it glides into a slim strip** joined to the layer's top: full width, 48 px, square, darker (`rgb(12 12 14 / .86)`), a line of white at 8% and a soft shadow under it; back at the top it floats again. The glide takes **280 ms** (place, size and corners on `--ease-glide`, colour `ease-out`), and **the page under it never moves** (the bar sits in a holder of no height). On its left the **back arrow, the app's [M round button](#round-buttons)** with the same room above, below and beside it, then the bar's title. **No Esc is written on it.** A profile's bar says **"User profile"**, as the page already shows the name big; once the name has scrolled under the bar, **the name takes its place**: the one leaving slides up 8 px and fades while the other comes up from 8 px below (220 ms), the other way on the way back. Admin's says "Admin". Screen readers hear the screen's own name. With reduced motion nothing glides. The arrow, Esc and the browser's back each close **one step** (a profile opened from Admin goes back to Admin, then the room). **Esc in a window over it** (a popup, a dialog, a question) closes only that window, or takes it back one step; the next Esc is the layer's (#297). Opening it closes what floats and leaves fullscreen.
- **It grows from where it was opened:** from a popup's box to the layer in about 250 ms, moving and scaling only; from elsewhere it simply appears.
- **Opened alone** (a link, a new tab), the same screen shows on its own **under the room's header**: the wordmark, the search, a soft **Enter room** button before the bell, the bell and my picture; no people button, no line under the header and no back arrow. On a profile the banner starts at the window's very top, the header floating over it.

  ![Someone's profile opened alone, under the room's header, with comments](images/design/person-page.png)

### Pages outside the room

**The pages before the room** (the landing page, Sign in, Create your account, Is this you?) are the next version's design, exactly: their own palette and sizes (`--entry-*` tokens), on near-black (`#08080a`) with white dots drifting slowly under a fade from the top (22 s a step), the mark at the top left and its links at the right; everything grows in steps with the window (×1 to ×1.5 from 1440 × 810 to 1920 × 1080, `--entry-zoom`).

![The landing page](images/design/landing.png)

- **The landing page:** the header (How it works, Sign in, Join now as a white pill); "Invite only" in a thin pill with an envelope; the headline "An easy **LIVE**, only on" and the mark, in Inter Tight 200 (84 px): LIVE a red neon sign (Quicksand, white-hot letters glowing red, hung on two thin wires) flickering every 7 s, the mark beside it lit and flickering on its own 9 s beat; "Got an invite? Start streaming now!"; Join now (a white pill with an arrow and a red glow under it). Under them a still picture of the room, its top edge lit by a red glow of three blurred layers drifting at their own pace (13, 17, 23 s). Join now leads to Create your account, Sign in to Sign in.
- **Sign in and Create your account:** one frosted card in the middle (340 px, 20 px corners, blurred over the dots): the mark, the title (Inter Tight 500, 22 px), its line, "Continue with" and one button, **Google** (Google's own "G"); under a hairline, the way to the other card ("New to Xovê? Create an account", "Already have an account? Sign in"). A sign-in's error is the `ErrorNotice` box above Google. "Privacy" and "Terms" at the foot.
- **While Google's window is open:** the page dims (black at 60%) under a small card: Google's "G" in a white circle, "Finish signing in in Google's window", "Pick your account there. Xovê carries on by itself.", Show Google's window and Cancel; the card's button reads "Waiting for Google…", greyed. Google's window opens small (500 × 600), centred over Xovê.
- **Is this you?:** the card with the person's banner along its top, fading into it, and the banner's glow behind the card (blurred, brighter, half strength); the face (68 px, rounded 18 px, the picture or two initials) over the banner's edge, the name, the code on its own line, the title, Google's "G" beside the email, "Continue as <first name>" (a white button across the card), and "Not you? Use another account".

![Sign in](images/design/sign-in.png) ![While Google's window is open](images/design/sign-in-waiting.png) ![Is this you?](images/design/is-this-you.png)

Request access (and request sent) and the room's queue, each in the **Page shell** (`form`, `waiting`, `message`, `wide`); the queue's card is the [Panel](#the-panel). A centred page has the mark (40 px) above its heading, the heading a `Headline`, the line under it a `PageText` lead (muted, the body's size); an error is the `ErrorNotice` box; a quiet note is small and muted.
![Request access](images/design/request-access.png) ![Request sent, waiting for approval](images/design/request-sent.png)

- **Can't reach Xovê** (`CantReachPage`), on the request-sent page's layout, when the app can't tell who's signed in:
  - **out of reach** (no answer, a timeout, or the proxy's 502–504): "Can't reach Xovê", "Trying again in N s." counting down, and "Reconnecting" in the quiet label pill with its grey dot beating; nothing to press. It tries again after 2, 4, 8, 16, 30 and 30 s;
  - **after those 6 tries:** "Check your connection and try again." with Try again (the primary button), which starts a new round;
  - **any other answer** (a 500, 403, 404, 429…): "Something went wrong", "Try again in a moment.", with Try again; pressed, it's a disabled "Please wait…" with a 14 px red spinner (a rotation; slower with reduced motion), off while it tries and for 5 s after a failure.
  - Only the API's "nobody is signed in" (401) shows the landing page.

![Can't reach Xovê, retrying](images/design/cant-reach.png) ![Something went wrong](images/design/something-went-wrong.png)

- **Request access:** "You need access" (or "Your request was declined"), its line, the note and Request access; once sent, "Request sent" with "Waiting for approval" in the soft label pill, its dot beating. At the foot, under a hairline, who's signed in (a person row) and "Use another account" (the quiet button), which opens Google's window with its account chooser, the page dimmed as on Sign in.

- **Admin:** over the room or alone (above): who's waiting (each a card: a person row with the time, their note quoted with a red line, Approve and Decline) beside the members (person rows, each name opening their profile; Remove asks first; an admin says "Admin" in the solid label pill). One column on a narrow window.

- **A profile** (`/u/<code>`; `/profile` opens mine), over the room or alone, in **layout B**: the banner behind the top (3 : 1; the person's own picture or colours, or one **generated** from their code: two or three colours picked from it and drawn as the banner editor draws, the same on every visit), **fading out under the name** (a tall, eased blend that starts gently above the name and is gone at its foot, with a faint shadow behind the name) so whatever lies behind shows through, with no seam; the picture with the name beside it (the arrow to the previous names right after it), About and "Joined <month year>" on the banner's foot; then, kept in from the window's edges and lined up with the name, "Find me on" (rows: the brand tile, the name there, the network) and the **Profile code** card (the code, with its copy button) on the left, **Comments** on the right; on mine, each piece edited where it is (below). The cards are borderless, set apart by a soft fill, with no dividing lines. One column on a narrow window. A code that finds no one: the heading "No one has this code".
- **Comments:** each comment a person's face, name, time and words, their replies set in under it (one level), joined to it by a line; "Leave a comment" opens a box with a round send button (no box left open), and Reply opens one under its comment; Delete (for its author, the profile's owner and an admin) asks first. The count beside the title is plain grey; "Leave a comment" is a soft button. On mine, the "…" beside it opens a menu with one switch, **Comments** ("Comments are off: no one sees them, you included. Turn them on and they're back." while it's off).
- **My profile, edited where it is** (#285): at rest it looks exactly like anyone's. Pointing at the name or About shows a small round pencil beside it; a click (or Enter) turns it into its field, in place, ending with a round red ✓ and a round × (About's under its box, beside its count); the name keeps its note (what any name may be, or when the next change is allowed). Esc is the ×; a click elsewhere leaves the field open. An empty About is a dashed pill under the name ("A line about you, for friends who find you." and "+ Add a line"); an empty Find me on a dashed card ("+ Add an account"). My accounts sit on a soft fill, each showing, when pointed at, its grip on the left, then a pencil (its dialog) and a × (asking first, "Remove Steam?"); each change saves at once. The picture and the banner each show one round button with a picture icon when pointed at (on the picture's lower edge, at the banner's top right under the header): the banner's opens **the banner editor** (below); the picture's opens **the picture's editor** (below). Esc in an editor is Cancel; at its question it's Keep; never the profile.

![My profile, with a comment](images/design/profile-page.png) ![My profile with nothing set: the boxes to fill](images/design/profile-empty.png)

![About open in place, its tick and cross beside the count](images/design/profile-piece-open.png)

- **The image editors** (#298): the picture's and the banner's Image tab are one pattern, top to bottom: the photo, its tools, the answer.
  - **The photo** is the card's cover, with the title ("Your picture", "Your banner") on its bottom left over a short fade into the card. The whole photo is drawn, dimmed past what's kept; what's kept is outlined (a white circle for the picture; for the banner, the cover itself). It's dragged (or moved by the arrow keys) and zoomed where it is; any part can be kept, the photo only having to cover what's kept, dark beside a narrow one. "Drag to move" shows on it until it moves. A kept photo opens whole, where it was saved; one kept before the originals (#312) is its own original, at 100%.
  - **The tools:** the [zoom row](#sliders); the banner's **preview** under its tabs (the whole photo small on a rounded field, the kept part a bright rounded window with a white edge, the rest dimmed: drag the window, or press anywhere to move it there); then **Recent**: a small label over one row, + first (dashed) for a new file, then the photos used before (circles for pictures, wide rectangles for banners), the one in the editor ringed in white; a × shows on one when it's pointed at and forgets it for good, never on the one in use.
  - **The answer:** a row across the card: the image's own buttons on the left, small rounded squares (Change with its picture icon; a red trash when one is in use); Cancel (words alone, no box) and a white Save on the right, taller, Save greyed until something changed. Save keeps only a new crop of a photo already kept, or the new file with its crop.
  - **Removing** asks in a small window in front of the editor ("Remove your picture?", Keep and Remove); Remove acts at once and the editor stays open, empty: my initial (a click chooses a file) or "No image yet", and Recent.

![The picture's editor: the photo past its circle, the zoom, Recent, the answer](images/design/profile-image-popup.png)

- **The banner editor** (#291): one narrow card (25rem) over the page, rounder (20 px) with no line round it, the banner large as its **cover** with "Your banner" on it over a short fade, the [tabs in words](#tabs) **Colours** and **Image**, and the answer row at its foot (Change and the trash on the left on Image, Cancel and Save on the right; Save greyed until something changed). It opens on what shows; the tab it's saved on says what shows next, and the picture and the colours are both kept. Cancel, Esc or a click outside forget it.
  - **Colours:** Palette (1, 2 or 3) and the dice; then the three colours' rows, each a swatch with its [picker and lock](#the-colour-picker-and-the-locks) and a strength slider with its lock, the rows past the Palette's count greyed. The cover is the [blend from dot to dot](#a-banner-of-colours-is-a-gradient-from-dot-to-dot). A colour's dot is dragged anywhere on the cover (or moved by the arrow keys), the others staying where they are, with its place lock behind it; a colour that comes into play (going to 2 or 3) gets the emptiest spot, as far as can be from the dots in use. With 1 colour the banner is plain: the strength greyed, no dots.

![The banner editor's Colours: three colours blended from dot to dot](images/design/banner-editor.png)

- **Image:** the image editor (above) on the cover: the photo on the cover itself, the preview, the zoom and Recent under the tabs; no image yet: stripes on the cover ("No image yet") and Save greyed. Each tab shows its own: a photo placed on Image waits there while Colours shows the colours and their dots (#313).

![The banner editor's Image: a photo placed on the cover, its preview and the zoom](images/design/banner-editor-image.png)

### Phones and tablets: see you on the big screen

![The screen on a phone](images/design/phone-notice.png) ![The screen on a tablet](images/design/phone-notice-tablet.png)

What a phone or a tablet sees, on every page: nothing else of the app, and no call to the server. Centred on the page's ground, top to bottom:

- **The mark** (36 px).
- **A computer drawn from the mark:** its four viewfinder corners (the top right one red) round a screen, the red dot on it, a stand under it.
- **The headline** "See you on the **BIG SCREEN**." (the shared `Headline`: "big screen" in the accent and in capitals, as "LIVE" on sign-in).
- **One line, apologising once at its start:** "Sorry, Xovê doesn't work on phones or tablets yet. Open `xove.app` on your laptop or desktop to watch and share with your friends." The address in the mono face.
- **No button:** a copied link doesn't move anyone to their laptop, and the address is short enough to type.

Its content stays clear of the phone's bars (the browser's safe areas).

## Accessibility

- **Focus is always visible:** a 2 px red ring, 2 px out (3 px around the round buttons' pill, white 4 px out around sliders).
- **Keyboard:** every control is a real button or input; a sound's button mutes on Enter and opens its slider on focus, which moves with the arrow keys; focusing a preview opens its row, Tab goes through it and on to the next preview, Shift+Tab and Escape back to the preview; the small view moves with the arrow keys; Escape closes panels.
- **Names:** every control and picture has a spoken name; the mark is "Xovê"; videos are named by whose stream they are. **A control's name holds the words it shows, in their order** (the bell: "Activity: Ana joined, now, 2 new"), so a person who speaks to their computer can say what they see; the stories' check holds it. A face's initial is drawn, not text, so it never joins a name.
- **Contrast** as in [Colour](#colour), checked by a test.
- **Reduced motion** as in [Motion](#motion).

## Rules for new work

- **Every page before the room is the next version's design, 1:1** (#295): its own `--entry-*` tokens, nothing borrowed from the room's look; a change to one is checked against its board, pixel by pixel and effect by effect.
- **Google only, in its own window** (#295): one provider button; Google opens in a small window centred over Xovê, and the page dims under a card saying where to finish until it's done or cancelled. A blocked window goes to Google in the same tab.
- **A person is shown by their Xovê profile** (#295): wherever Xovê asks who someone is, it shows their banner, face, name and code (the code always on its own line, never on the name's), and their Google email beside Google's "G", without words.
- **Lit things flicker on their own beat** (#295): a neon sign's flicker (dims three times a beat, step by step), each lit thing on its own length, so they never blink together; with reduced motion, nothing moves.
- **Use the tokens.** Every colour, size, duration, easing, layer and window size comes from `tokens.css` ([Tokens](#tokens)), sizes in rem. A new one is a design decision: it needs an approved draft first, then it lands in `tokens.css` and here.
- **Red means the brand, live, or the cue.** Don't use it for anything else.
- **The cue** (`shared/components/cue`) is how the app points at a control: a sharp 1.5 px red border pulsing in place (never a spreading ring), with a slight glow around it like the stage's ambilight (14 px, the red at 35%); two slow 1 s pulses, then lit and still until the next press anywhere else (or the panel closing). With reduced motion, lit and still from the start. It's a ring of its own over the control, drawn anew for each request, so the control keeps its shadow and focus; round a picker, it takes the open list in too.

  ![The cue on Change](images/design/cue.png)

- **A button that opens a panel never also changes a setting** (the cog only opens the settings). A button that _is_ a sound mutes it with a click, and opens its own slider on a rest.
- **Controls by owner:** what I hear on the left of someone's stream, me on the right; my stream's controls only on my stream. A mic icon means my mic.
- **One switch per sound, following the person:** a person's sound and voice are on or off wherever they are, big or small, once I touch them.
- **Small pictures show their buttons only when asked** (a point): outside the picture, in a row. A row is its picture's width and centred on it, and nothing in it moves under the pointer.
- **One cue per state, the same use the same effect:** who's talking is one talking cue, the round button's, identical on a voice and a preview's voice (a picture's ring takes its values; my own speaking shows on my face, not my mic); on or off with the real sound, never a level or a fade, because a cue must be seen.
- **A move or a press on the stage shows the controls; buttons are only buttons.** Only the keyboard's focus keeps the controls up. What tells me who's speaking (a heard voice) never fades by itself.
- **Even spacing:** a row of pictures keeps one gap between all of them, counting what peeks out behind one; a button sits in the middle of its box both ways.
- **Say each thing once:** on one screen, a fact (who's here, the seats, that nobody's sharing) appears in one place only.
- **A panel's places are fixed.** A set of controls (the sounds I hear, and any like it) keeps every place it will ever have; one that can't be used yet is greyed in place, never left out, and never counts for a summary.
- **Unavailable, not hidden.** An option that can't be used here stays in its place, greyed out at **45% opacity**, every control alike (a round button, a pill, a tab in `--text-disabled`, a segment, a switch, a slider, a sound I can't hear), with its reason in its tooltip, so a panel looks the same on every device.
- **Every scrollbar is Xovê's** (#299), wherever something doesn't fit, at any window size or zoom, in every browser, the page's own included: **4 px, no arrows, white at 22%, 40% while its box is pointed at.** Written once in `global.css` for every box: Chromium and Safari get only the `::-webkit-scrollbar` style (given the standard `scrollbar-width` too, Chrome prefers it, arrows included); Firefox gets its own thin one, a little wider, which can't be shaped further (Xovê's own covers the layer and the page there too).
- **A scrollbar respects its box and never cuts the content** (#299): its track stops 16 px short of a box's ends (a panel's corner; a picker's list sets its own), so it never runs into a rounded corner; where a picture runs to the edge (a layer, a screen opened alone), the browser's scrollbar is hidden and **Xovê draws its own over the content** (`ScrollThumb`): 3 px from the edge, 16 px clear of the layer's corners (3 px from the window's ends), at least 32 px long, brighter while pointed at or dragged, draggable through a 12 px grip; the wheel, keys and touch scroll as before.
- **A bar over a scrolling page floats at the top and becomes a slim strip once scrolled** (#299), the glide moving only its place, size, corners and colour; **a bar repeats nothing the page shows big** (a profile's says "User profile" until the name scrolls away); **a bar never shrinks to make room**; **a back button is the app's round one**, with even room around it, and **a key is never written on a bar** (Esc works without saying so).
- **A video in a frame is one frame** (`StageVideoFrame`): 16:9, black, **8 px corners**, the picture letterboxed inside under a hairline: Also live's cards and the camera's preview.
- **Draft first:** a visual change starts as a draft approved before the work starts: a change to screens that exist, as a prototype in the app itself; a brand-new screen may start as a clickable HTML draft with these tokens and fonts. The approved draft is the reference the code must match.
- **Check every size:** a 2K monitor both ways (2560 × 1440 and 1440 × 2560), 1920 × 1080, a narrow window, the empty room, and the phone and tablet screen.
- **Reuse the components:** the shared blocks in `shared/components/`, each shown in Storybook: `Icon`, `IconButton` (the round button, L and M, and its other purposes), `ActionPill` (and its `LiveDot`), `LabelPill`, `PersonRow`, `PersonName` (a person's name, capped and whole in the tooltip), `PageText`, `Tabs`, `DropUpRow`, `Face`, `Switch`, `LiveBadge`, `Headline`, `ErrorNotice`, `Button`, `Slider`, `Segmented`, `Toast`, `Wordmark`, `Panel` and `PanelSection`, `PageShell`, `Field`, `CountChip`, `ControlLabel`, `MenuRow`, `Dropdown`, `Picker`, `DropUp`, `Tooltip`, `Modal` (a window over everything; its `layer` size a screen over the room, scrolling in `LayerScroll` under `LayerBar`), `ScrollThumb` (Xovê's scrollbar over the content), `NameButton` (a name that opens a profile), `SoftCard` (a borderless card, its title with a count and a quiet line), `SearchField`, `BrandTile`, and the profile's pieces (`ProfileCard`, `ProfileName`, `ProfileAccounts`, `ProfileBanner`); and `StageNotice`. **One block per purpose** (ADR-0094): what does the same job is one block, even where today's values differ; what does a different job is its own block, however alike it looks, so changing one never changes another. A new control follows their sizes, motion and focus ring. A choice from a list is a `Picker` (one box, floating, with the slim scrollbar when long), a few options a `Segmented`, and a quick action over a live button a `DropUp`, everywhere in the app.
- **Panels open over the button that opened them,** never from a side. **Panels are frosted, never opaque**; nothing over the video hides the round buttons.
- **Say what effects cost:** blur, canvases and animations run on every frame; keep them to what's here.
- **A screen says only what matters.** No readouts that imitate real equipment (clocks, meters, rulers, format tags, made-up numbers), and no frame inside another frame.
- **One short line under a heading, at most,** and an invitation rather than an order (see [Name and voice](#name-and-voice)).
- **Light comes from something, never brighter than it:** a glow round a screen or a picture is measured from what's on it.
- **The pointer stays a pointer:** no glows, trails or effects under it.
- **Effects are part of the look, not settings:** an effect is calm enough to need no switch to turn it off; reduced motion is the only switch, and it stills or skips them.
- **Computers only, for now:** a phone or a tablet gets one honest screen on every page, never a broken or partial app; nothing new is built for them.
- **One round button, two sizes:** every icon-only button on a picture is the round button, L 48 for my own and M 34 for the rest; a button with words is an action pill, a name over a picture a label pill. A new one takes one of these, never a size or a glass of its own.
- **Unavailable is the same control, greyed:** a way that can't be used here keeps the shape and size of the ones that can, greyed in place with its reason, never a smaller or different button.
- **The ways to start stand alone:** the row that starts a stream holds only its choices; the settings stay in the stage's corner beside fullscreen, as over a stream.
- **A line gives way before the buttons do:** where a stage is too short for a heading, its line and its buttons to clear the corner's buttons, the line goes first.
- **Centred as a whole, in the middle:** a group of buttons is centred as one row, with nothing invisible to balance it; a screen's content sits in its middle both ways, with no offset to clear corner buttons.
- **The empty stage keeps the stage's shape:** 16:9 when nobody is live, as with a picture; never a taller box to make room.
- **A picture is drawn from the mark:** an illustration uses the mark's own parts (its viewfinder corners, the top right one red, and the red dot), not a new style.
- **Point to the next step in words when a button wouldn't help:** a short address to type beats a copy button that moves nobody.
- **An apology is said once, at the start:** "Sorry, …", then what to do.
- **A person is called by their whole name, everywhere** (#286): never just its first word ("Pizza com Fruki", not "Pizza"), drawn with `PersonName`.
- **A name is capped at about 20 characters' width** (`--name-width`, 20 ch, scaling with its font), in a label, a row, a heading or inside a sentence; past that, or where its place ends first, it's cut with "…". **The profile page is the one place a name shows in full**, wrapping between its words when it must.
- **A cut name says itself whole in the app's tooltip**, above it, after the tooltips' rest, or at once on the keyboard's focus where the name is in a control (a row, a name button, a tile's label; plain text isn't made a tab stop). The tooltip holds the name alone, and **only a cut text gets one**; a screen reader hears the whole name from the page, never twice.

  ![A cut name, whole in the tooltip](images/design/name-cut.png)

- **A tooltip saying a cut text whole sits on that text, like a speech balloon:** centred on the cut text itself (not on the row, chip or button holding it), **8 px above its letters**, the same for a big name as a small one, with a **7 px arrow** pointing at it (from below it where there's no room above, from the side for a list's option). The round buttons' labels keep their look: no arrow, 10 px from the control.
- **It pops out of its arrow:** from 90% size, slightly towards the text and faint, to 104%, then settled, in 160 ms (transform and opacity only, a negligible cost); with reduced motion it just appears. The picker's long options pop the same way.
- **No "·" beside a name:** a name and what follows it are two pieces of text, two elements, apart ("Watching Marina", then the count). On a preview, the kind ("Screen", "Camera") is a label pill of its own in the picture's top-left corner, the name alone on its label at the bottom.
- **A button says the act, not the person:** "Remove", not "Remove Ana"; the row already says who. **A row's act sits at its end,** opposite the face and the name.
- **Someone's own words stay as they wrote them:** a request's message, a comment, are never cut or changed.
- **A headline's key words in the accent and in capitals:** one short phrase in red, written in lowercase and shown in capitals so a screen reader says the word, as "LIVE" on sign-in and "BIG SCREEN" on the phone screen; never a whole line. A page's heading is always the `Headline` block.
- **An error on a page is the error box** (`ErrorNotice`), never a bare red line.
- **A person is one row** (`PersonRow`), wherever people are listed.
- **A quiet way out or back is the quiet button** (`Button` quiet: muted, underlined only when pointed at), a link when it goes to a page.
- **A status or a role is a label pill** in red (soft for a status, solid for a role), or grey (quiet) for a status that isn't red news ("Reconnecting"), never a pill of its own; a dot that beats uses the app's one beat (`@keyframes beat` in `global.css`), as LIVE's does.
- **Every page outside the room is on the Page shell;** a profile and Admin are screens over the room instead (or alone under its header). The phone notice is the one exception: it stands in for the whole app on a phone, with its own frame clear of the phone's bars.
- **One exception to the tokens:** Google's sign-in button, white with Google's "G" in Google's own colours, as their rules ask.
- **One page for every "can't tell who you are"** (a rule for the whole app): the request-sent page's layout, never the landing page, which only a real "not signed in" shows.
- **What the app retries on its own offers nothing to press** (a rule for the whole app): automatic retries are paced by the app alone, so nobody can set them off faster than their timers.
- **A retry button can't be spammed** (a rule for the whole app): pressed, it turns into a disabled "Please wait…" with a small red spinner while it tries, and stays off a moment after a failure; or it goes away with the round it starts.
- **Errors say nothing specific** (a rule for the whole app): plain headlines ("Can't reach Xovê", "Something went wrong"), never a code, a cause or a detail about the server.
- **A first impression plays once:** an intro plays the first time in a visit, never again for the same state, and never for reduced motion.
- **Light on the wall comes only from a picture** (a rule for the whole app): the ambilight round a shared screen or camera, and nothing else; a screen with nothing playing leaves the wall dark.
- **One way to start, the same everywhere** (a rule for the whole app): Go live and its menu, wherever starting is offered (over a stream, on the empty stage), never a second set of start buttons.
- **A halo hugs its control** (a rule for the whole app): a thin line on the control's outside edge and a glow going outward from it, never drawn under a glass control and never a ring standing off it.
- **A flickering light is a failing tube** (a rule for the whole app): quick bursts and straight back, never a slow fade or a breath; a light that breathes is a halo, not a flicker.
- **Ambient motion costs nothing to draw** (a rule for the whole app): only transforms and opacity, never a canvas or anything drawn per frame; still with reduced motion.
- **The header: the mark left, the search in the middle, the buttons right** (a rule for the whole app, #283): the search always open in the true middle; the bell, people and my picture at the right, in that order. A search's results are headed "People" and open the full profile.
- **The header's buttons share one glass** (a rule for the whole app, #278): 40 px, the round buttons' glass; a button with a count or words is a pill of the same glass and height.
- **A list whose rows do something lights them** (a rule for the whole app, #278): a row that opens something (a person in the people drawer, an activity) is a button, lit like a menu row when pointed at; a list of people that does nothing stays still.
- **A popup has no icons; its name is the way in** (a rule for the whole app, #283): pointed at, the name in a popup shows a subtle underline (thin, half see-through) and a click grows the popup into the full profile; the acts (copy, edit) live on the full profile, as buttons with words. The popup's name sits beside the face, on the banner's foot.
- **A profile code is written in few places** (a rule for the whole app, #278, #283): the full profile's Profile code card (with "Copy profile code"), the toast after copying ("Copied Marina's code K7Q4-M2XP") and a search result, where it tells people with the same name apart; never in a popup; always in capitals, with its dash.
- **A name that opens a popup isn't underlined** (#282, narrowed by #283), pointed at or open (the stage's name): the pointer says it can be clicked. A name that opens the **full** profile (a popup's, Admin's members) shows the subtle underline when pointed at (`NameButton`).
- **Previous names sit behind an arrow** (a rule for the whole app, #278): a small arrow right after a name opens the names they had; on my own, each has an × and there's "Remove all". Their panel hangs past whatever holds it (a popup's foot, a card in the people drawer's scrolling list), never clipped (#307): it's drawn in the browser's top layer, under its arrow (moved left only as far as it needs to stay 8 px inside the window), following it as the list scrolls (#287).
- **A switch for a way of seeing goes with the menu's switches** (a rule for the whole app, #307): a choice of how things look (the ambilight, the Admin view) is a switch row in my menu's switches section, the same `Switch` row; the action rows (Your profile, Admin, Sign out) stay plain rows.
- **A slider sits under its own switch, last in its group** (a rule for the whole app, #300, replacing #307's "under the ones before it"): the switches come first, together (the Admin view, then the ambilight), and the ambilight's brightness ends the section, never between two switches.

  ![An admin's menu: the Admin view first, then Ambilight and its brightness](images/design/menu-admin-view.png)

- **A confirm that can't be undone says what happens, in place** (a rule for the whole app, #307): the action's own row gives way, in the same panel, to one muted line saying what happens ("They're gone for good, for everyone.") and the action and Cancel side by side, half the width each, as XS Action pills (the act red, Cancel dark); the panel grows to fit by its height on the unroll (260 ms) and the line fades in; the focus goes to Cancel, and Cancel brings the row back. Something undone at once (one ×) doesn't ask.

  ![Remove all asking, in place](images/design/remove-all-asks.png)

- **What only admins see is marked** (a rule for the whole app, #307): an admin's extra (a name its owner hid) shows after the others, muted, with a small "hidden" note; and only with the Admin view on, so an admin sees what members see until they choose otherwise.

  ![A name Marina hid, marked, in her popup](images/design/hidden-name.png)

- **Editing happens where the thing is** (a rule for the whole app, #285, replacing #278's edit mode): no page-wide edit mode and no Edit button; each piece edits and saves on its own, in place; a sub-task (adding an account) is a dialog (the shared `Modal`), never inline.
- **Nothing editable is marked at rest** (a rule for the whole app, #285): what can be edited shows only when pointed at or focused (a pencil, a grip, an image's button), fading in with opacity only.
- **A pencil beside a piece** says it can be edited (a rule for the whole app, #285): a small round soft button right after it, when pointed at; a click anywhere on the piece opens it.
- **A field edited in place ends with a round ✓ (red) and ×** (a rule for the whole app, #285): at the field's end, or beside a box's count; Esc is the ×, and a click elsewhere never throws away what was typed.
- **Something not set yet is a dashed box** (a rule for the whole app, #285): a dashed edge instead of a fill, a line saying what goes there and a soft "+ Add" button; shown only to the person who can fill it, never to anyone else.
- **An image's actions live in its popup** (a rule for the whole app, #285): on the image, one round button with a picture icon, shown when pointed at or focused; changing and removing are in the popup it opens.
- **Removing asks first, where it happens** (a rule for the whole app, #285, #298): in a small window in front of what it's in (an image's editor, an account, a comment's Delete), with Keep and Remove; the window behind stays open after it.
- **On a profile, the name sits beside the picture** on the banner's faded foot (a rule for the whole app, #278, #283), in a popup and on the full profile alike; the banner fades out under it, so the name always reads.
- **Another network is its brand tile** (a rule for the whole app, #278): its mark (from Simple Icons) on a small tile tinted with its brand colour, the only place brand colours appear; their owner orders them; a popup shows at most 5, then "+N" to their full profile.
- **No banner is a generated one** (a rule for the whole app, #283, drawn by #291's drawing): two or three colours picked from the person's code, drawn as the banner editor draws them, so it's the same on every visit and the editor opens on exactly it; a still picture, costing nothing.
- **A banner of colours is drawn from numbers** (a rule for the whole app, #291): each colour's colour, strength and place, saved as numbers and drawn the same everywhere: on a profile, in a popup, on the editor's cover, and for a banner generated from a code.
- <a id="a-banner-of-colours-is-a-gradient-from-dot-to-dot"></a>**A banner of colours is a gradient from dot to dot** (a rule for the whole app, #308):
  - **Each dot is a stop:** between two dots the colour runs evenly from one to the other, the whole way; beyond the last dots, out to the border, each colour stays full. No dim edges, no dark ground.
  - **No line, step or band anywhere:** where three colours meet, they blend smoothly from all three. A gradient is never shorter than 0.6 of the banner's height: dots that come close mix their colours, and dots on top of each other are one mixed colour.
  - **Strength is how much of the way a colour takes:** the middle between two dots moves toward the weaker one (100 against 0: 85% of the way from the stronger).
  - **Colours mix as a CSS gradient does, in RGB, and are drawn as picked:** white is white. Where the banner under the name is lighter than 62%, a shade darkens its fade, up to its darkest over white, so the white name stays readable.
  - **One colour is flat.**
  - **The cost:** a CSS gradient can't put three stops anywhere, so the banner is a small picture (150 × 50), computed once when its colours change (about 3 ms in Chrome on a desktop), stretched to the banner. Nothing runs while it's on screen; while a dot is dragged, the editor's cover is computed again on each move.
- **Random colours follow colour theory** (a rule for the whole app, #291): harmonies weighted neighbours 40%, a bridge 30%, a soft opposite 15%, shades of one hue 10%; picked in OKLCH with a similar strength and the lightness stepping one way (lighter leaning warm); yellows and limes only light, never a muddy start; places spread out, 1 roll in 5 an accent close to an end. What's locked is kept.
- **One narrow card for an editor** (a rule for the whole app, #291): the thing edited large as the card's cover, its controls under it, no wide layout; a card with a cover is rounder (20 px) and has no line round it.
- **A picture is placed where it shows** (a rule for the whole app, #291, #298): an image is moved and zoomed on the cover it fills, never in a second frame or a separate crop step; the whole photo shows past what's kept, dimmed, and what's kept is outlined.
- **Any part of an image can be kept** (a rule for the whole app, #298): the photo only has to cover what's kept, never the area around it; beside a narrow photo that area shows dark, so a person can keep a part near its edge.
- **A wide image is placed with its whole shown small** (a rule for the whole app, #298): under a part too wide to show the photo around it, a preview: the whole image small on a rounded field, the kept part a bright rounded window with a white edge, the rest dimmed; the window is dragged, or jumps where the preview is pressed.
- **One pattern for every image** (a rule for the whole app, #298): an image anywhere is edited in the same order and with the same controls: the photo, its tools (the zoom as a full-width row, the wheel anywhere on the editor; Recent), the answer; the title on the photo; short words ("Drag to move", "Recent", "Change"), no sentence explaining a control.
- **An answer row spans its card** (a rule for the whole app, #298): what acts on the thing on the left (small rounded squares: Change, the red trash), the window's answer on the right (Cancel as words, the act white and taller), the act greyed until something changed.
- **What was used before is kept to pick again** (a rule for the whole app, #298): a small "Recent" row, newest first, + first for a new one, the one in use ringed in white; × (when pointed at) forgets one for good, never the one in use.
- **Nothing is hidden; unused is greyed** (a rule for the whole app, #291): rows past a count stay, greyed; only what has nothing to show (a dot with no colour to place) goes. A slider's name is for screen readers: no "Strength" beside it.
- **What's dragged stays wholly in view** (a rule for the whole app, #291): a handle dragged on a picture stops half its size in from the edges, so a rounded corner never hides it and it can always be grabbed again.
- **Words said, not shown, use `data-said`** (a rule for the whole app, #278): the one rule in `global.css` for a screen reader's words (a heading the layout makes plain, a counter's unit), never a copy of it.

- **Never leave the room** (a rule for the whole app, #283): a screen opened from the room (a profile, Admin, and any later one) is a layer over it, the room going on, dimmed (no blur over video), behind; back closes one step, with the arrow at the layer's top left, Esc or the browser's back; Esc in a window over a screen closes that window alone (#297).
- **A screen opened alone wears the room's header** (a rule for the whole app, #283), without the people button or a line under it, with Enter room before the bell and no back arrow.
- **A popup grows into what it opens** (a rule for the whole app, #283): from its own box, about 250 ms, moving and scaling only.
- **A popup opens in one place for one thing** (a rule for the whole app, #283): whatever opened it (the stage's face or name), it sits in the same place, lined up with what it's about (the stage's details, just above them).
- **Sections keep a margin** (a rule for the whole app, #283): under a profile's banner, the sections line up with the name, never at the window's edge.
- **Cards have no border** (a rule for the whole app, #283): a soft fill sets them apart, with no dividing lines inside (`SoftCard`).
- **A count is plain grey** (a rule for the whole app, #283): red is for notices, never a count.
- **Writing opens from a button** (a rule for the whole app, #283): a box to write in opens from its button ("Leave a comment", Reply) with a round send button, and no empty box is left open.
- **A banner is as tall as what stands on it** (a rule for the whole app, #283): it ends with the words on it (a profile's name, About and Joined; Admin's title and counts) and fades to dark just under them.
- **Soft buttons on banners, cards and the header** (a rule for the whole app, #283): an act there (+ Add an account, Enter room, Leave a comment) is the soft button, never red; red stays for the one act a screen is about (Approve).
- **Buttons are rounded squares** (a rule for the whole app, #298): the soft button and every new button have rounded corners, not round ends.
- **A section's options hide under its "…"** (a rule for the whole app, #283, #300): a setting of a section (its comments on or off) lives in a menu under it, never a switch left on the card.
- **A section's options menu is my menu's panel** (a rule for the whole app, #300): the same glass, border and 16 px corners, each group of rows in its section, right under the "…", aligned to its right edge, at its own width; its edges meet the buttons beside the "…" only by chance.
- **A setting in a menu is a switch row with an icon** (a rule for the whole app, #300): the words name the thing and never change, the icon shows the state (crossed while off), the switch at the row's end. Flipping it leaves the menu open (Esc, a press outside or its button closes it), and it acts at once with no question when nothing is lost; a refused change puts the switch back and says why in a toast.

  ![My Comments card with its options open](images/design/comment-options.png)

- **A reply joins its comment by a line** (a rule for the whole app, #283): from the comment's picture down, turning rounded into each reply's.

  ![A comment and its reply, joined by a line](images/design/comment-thread.png)

- **A screen with no person gets a head like a profile's** (a rule for the whole app, #283): Admin has a dark red banner, a round shield where a profile has its picture, its title and its counts, then its parts in soft cards.

- **A profile opened from a list unfolds inside it** (a rule for the whole app, #287): from the person's row, in place, never as a popup over the list.
- **A click opens; pointing only lights** (a rule for the whole app, #287): one thing open at a time in a list.
- **Every change of shape runs in steps** (a rule for the whole app, #287): disappear, a blank moment, contract or expand, load, appear; a switch runs them twice, one after the other, never both at once.
- **The red ring is the one sign of live** (a rule for the whole app, #287): slim, glowing outwards; no screen or camera icons beside people.
- **A side panel sits beside the stage, never over it** (a rule for the whole app, #287): the stage moves to make room.
- **A drawer's header is its tab switch** (a rule for the whole app, #287): it folds with an up arrow into the button that opened it.
- **A tab that isn't ready yet is there and says so** (a rule for the whole app, #287).
- **Sections only where they mean something different** (a rule for the whole app, #287), headed in small capitals with their count.
- **No lines inside a panel** (a rule for the whole app, #287): spacing separates its parts.
- **A capacity is a thin green glowing line and "x/y"** (a rule for the whole app, #287), labelled for screen readers.
- **A tab switch's outline lines up with the content's left edge** (a rule for the whole app, #287).
- **Faces sit 6 px in from the content's edge** (a rule for the whole app, #287), so a ring's glow stays inside the panel.
- **A search field sits under a panel's summary, past 8 entries** (a rule for the whole app, #287); a section the search leaves empty hides.
- **What sums up a list is pinned** (a rule for the whole app, #287): only the list scrolls, fading at the edge with more.
- **The stage's light stays behind a panel beside it** (a rule for the whole app, #287): a side panel is a layer over the stage's, so the light glows through its frosted glass, blurred and dimmed, and never over its faces and words, which keep their own colours.
- **A panel is see-through glass** (a rule for the whole app, #316): about 70% dark with a 32 px blur, so the room shows through it, softened; every panel and drop-up uses the one panel glass (`--panel`, `--panel-filter`), never its own blur.
- **A drawer is lighter glass than a popup** (a rule for the whole app, #316): what opens beside the stage (the people drawer) sits only over its light, so it's 45% dark (`--panel-drawer`), with its own lighter quiet grey and amber; what appears over the stage (menus, settings, drop-ups, cards) keeps the 70% glass, readable over any picture. Its words are held to 4 : 1 with a white page on the stage, a rare worst case, so the drawer stays see-through. A new drawer beside the stage takes the drawer's glass.
- **Text on a panel has its own quiet grey and amber** (a rule for the whole app, #316): `--text-muted-glass` and `--warn-glass`, lighter than the page's, so they read over any picture behind the glass; off glass the page's colours stay. A new text colour on a panel gets its glass version and joins the style check's glass list.
- **The round buttons' glass is apart from the panels'** (a rule for the whole app, #316): `--glass` stays darker and lighter-blurred; a change to the panels leaves it alone.

## Keeping this page current

The pictures are shot from the real app, with fake people and moving pictures, by a script that drives a headless browser through every screen and size (it lives with the project's tooling, outside this repo). After a visual change, retake them and update the text in the same pull request.
