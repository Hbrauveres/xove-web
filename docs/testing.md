# Testing

How the web app is tested, with a real example of each kind, and how to run the tests. Every push runs them in the commit checks ([`ci.yml`](../.github/workflows/ci.yml)), with the build, a check that the image starts, a vulnerability scan and a static analysis.

## At a glance

| Kind                                                                                | What it proves                                                                                                                                                                                                               | Example                                                                                                                            |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [Rules as plain functions](#rules-as-plain-functions)                               | The decisions, with no browser: which device, which quality, how the ambilight is laid out, who is big; the room as data and what it shows (`features/room/stores/room-store/room.model`, `room.selectors`), in milliseconds | `services/media-devices-service/utils/is-handheld.util.test.ts`, `features/room/stores/room-store/*.test.ts`, `**/utils/*.test.ts` |
| [Components](#components)                                                           | One component's output for given props                                                                                                                                                                                       | `components/**/*.test.tsx`                                                                                                         |
| [Pages, used like a person](#pages-used-like-a-person)                              | Whole flows: a page at a URL, with a fake API and a fake LiveKit                                                                                                                                                             | `pages/*.test.tsx`, `routes/app-routes/app-routes.component.test.tsx`, `features/room/hooks/*.test.ts`                             |
| [The style check](#the-style-check)                                                 | What the stylesheets promise: text readable on every surface, rules no browser drops, motion off when asked                                                                                                                  | `scripts/check-styles.ts`                                                                                                          |
| [End-to-end, every feature at 1920 × 1080](#end-to-end-every-feature-at-1920--1080) | Each feature case, in a real browser, on the whole app with its fakes, at 1920 × 1080: what a person sees at rest, pointed at, focused and pressed, and the frames in between (no blink, no move)                            | `e2e/**/*.e2e.ts`                                                                                                                  |
| [Pictures and sizes](#pictures-and-sizes)                                           | Each screen on every device size                                                                                                                                                                                             | The design sheet's pictures                                                                                                        |

All of it but the end-to-end tests runs with Vitest, Testing Library and jsdom (a browser's page model in Node, without WebRTC or real layout); those run with Playwright Test in Chromium.

## Rules as plain functions

Anything that decides something is a plain function, so its tests need no rendering and cover every case. From `services/media-devices-service/utils/is-handheld.util.test.ts`, with the media queries answered directly:

```ts
it("isn't, for a computer, a touch-screen laptop or a narrow window: their main pointer is fine", () => {
  browser({ "(any-pointer: coarse)": true, "(max-width: 600px)": true });
  expect(isHandheld()).toBe(false);
});
```

The same goes for the stream presets (`services/media-devices-service/constants/devices.constants.ts`) and how they're sent and capped (`services/livekit-service/utils/publish-options.util.ts`), the room's state person by person (`services/livekit-service/utils/room-state.util.ts`), the stage light's grid and mask (`features/room/utils/light-grid.util.ts`, `features/room/components/stage/stage-light/utils/`), who is big by default and what I hear (`features/room/utils/*.util.ts`), and the mark's geometry and animation (`shared/components/wordmark/utils/`): a test fails if the favicon drifts from the geometry.

## Components

A component rendered alone, checked by what a person sees and hears from a screen reader. From `features/room/components/stage-info/stage-now-watching/stage-now-watching.component.test.tsx`:

```tsx
it("names who is on the stage, live, what they share and for how long", () => {
  render(<StageNowWatching sharer={bruno(true)} />);

  expect(screen.getByRole("heading", { name: "Bruno" })).toBeInTheDocument();
  expect(screen.getByText("LIVE")).toBeInTheDocument();
  expect(screen.getByText("Screen with camera")).toBeInTheDocument();
  expect(screen.getByText("12:40")).toBeInTheDocument();
});
```

## Storybook

Every component in the new structure has its **stories** beside it (`error-notice.component.stories.tsx`): one per state, shown alone in Storybook. The code check flags a component without them ([the checks](architecture.md#the-checks)). Storybook uses the app's tokens, fonts and build settings, so a story looks as the component does in the app.

Each story also runs as a test in a real browser (headless Chromium, through Vitest's browser mode): it fails if it throws, or if it breaks an accessibility rule (axe, contrast included). That's its own run, apart from `npm test`, so the jsdom suite stays fast; the commit checks run it as `3 · Storybook`.

A story keeps its own sample text, like a test, and shows a state a person can reach: resting, floating, too long, disabled. It isn't a test of behaviour: what a component does is still tested in its `.test.tsx`.

## Pages, used like a person

Most tests render a real page, or the whole app at a URL (`renderApp`, `testing/factories/app-render.factory.tsx`), and use it the way a person does: `userEvent.click`, finding things by role and label. Two fakes stand in for the outside world, in `testing/fakes/`:

- **`api.fake.ts`** replaces `fetch` with a small in-memory API. A test sets its state (who I am, who's sharing, the comments, a forced failure; a request with no answer at all, one that hangs until it's aborted, or one unanswered for its next few tries: `unreachable`, `hanging`, `unreachableFor`), and checks the requests the app sent (`server.calls`), headers included, so the CSRF token is tested too. It also plays the API's events: each event stream that opens gets a snapshot of the fake's state, every change a request makes sends a fresh one after its answer (as the API's events arrive), and a test that changes the fake directly calls `server.tell()` (a snapshot to every open stream) or `server.send(type, data)` (one event).
- **My images' originals** (`image-api.fake.ts`, part of the fake API): `server.originals.picture` and `.banner`, newest first, are what the API keeps of each image (its code, size, crop, whether it's in use, its original's and its cut's addresses; `aRecentImage()` in `testing/factories/recent-image.factory.ts`). An upload keeps its file as an original (at a `blob:` address in a browser, so it shows), a new crop answers with the original's address and where it was cut (`…#x,y,w`), forgetting one in use is refused as the API refuses it. The fake doesn't cut: that's the API's, tested there.
- **No image decoding:** jsdom decodes no image, so a test of the image editors stubs `imageService.load` and `open` with a bitmap of a size (`{ width, height, close }`).
- **`event-source.fake.ts`** replaces the browser's `EventSource` in every test (the setup stubs it, and resets the tab's event stream after each test): nothing goes on the network; a test can send an event (`sendEvent`), drop a stream or refuse one, and wait for the next to open (`whenEventSourceOpens`).
- **`livekit.fake.ts`** replaces `livekit-client` (jsdom has no WebRTC), with LiveKit's own names; its parts are split by what they fake (`livekit-room.fake.ts`, `livekit-local-participant.fake.ts`, `livekit-tracks.fake.ts`…). A test plays the other people: someone joins (`lastRoom().join(...)`), starts a screen (`publishScreen(...)`), or the browser's own "Stop sharing" bar is used (`browserStopsMyShare()`). What the next screen pick is (a window, a tab or the whole screen) is `nextSurface`. Voices too: someone's mic (`publishVoice`, with a sound track to measure), muted (`muteVoice`), and my own mic, allowed, blocked or missing (`nextMic`), with the gate set on it (`setProcessor`). Who's speaking is measured from the sound: `stubVoiceLevels()` (`testing/factories/audio.factory.ts`) fakes the browser's audio context, and a test says when a voice speaks (`speak(track, on)`); A screen through the graphics card is `publishCardScreen`, and `withGraphicsCard()` (`testing/factories/graphics-card.factory.ts`) plays a browser with a card. `setSpeaking` (LiveKit's own guess) stays only to show it's ignored. The browser holding the page's sound back is `holdSound()` (LiveKit's `canPlaybackAudio` false, until `startAudio` lets it play).
- **Factories** (`testing/factories/`) make each test's own data, fresh on every call: `aSharer()` (someone sharing, with new tracks), `aStreamControls()` (my screen, camera and voice controls, every action a spy), `aTrack()`, `aLiveStream()` and `anAnswer()` (the API's streams answer, for the room's model), `aFold()` (the small view's fold, every action a spy), `readsAppConfig()` (`app-config.factory.ts`: the app's settings read from a given file, and `THREE_AND_TWO`, a screen at three qualities and a camera at two), and `onFakeClock()` (fake timers on a fixed clock, with a `userEvent` that moves them along); `cut-name.factory.ts` lays a name out as cut (`laidOutCut()`, since jsdom lays nothing out) and rests the pointer on it (`restOn()`), with `LONG_NAME`.
- **The modal dialog:** jsdom has `<dialog>` but not `showModal()` or `close()`; `testing/setup.ts` gives them (open, and the first control focused, as the browser does). The page behind it and Escape are the browser's, checked in the e2e cases.
- **No animations:** jsdom has no `element.animate`, so `testing/setup.ts` takes away any a test gave it; where the browser can't animate, the small view just folds. A test of the move defines its own `animate`.
- **The app's settings:** `testing/setup.ts` resets what `/config.json` gave (`appConfig.reset()`) after each test; a test that needs a number of places loads its own.
- **No canvas:** jsdom has none, so `testing/setup.ts` makes every canvas give no drawing context; what draws (the ambilight) does nothing in tests. A test of the drawing stubs its own context: `recordCanvases()` (`testing/factories/canvas.factory.ts`) records what the stage light asks of it (videos drawn, blurs, cuts, never a pixel read), with `playingVideo()`; how it looks is checked in a real browser.

The room's wiring tests check that a click reaches the store, LiveKit and the API, and the screen shows the result; each sits beside the area or piece it wires (the stage, my buttons, the header, the row under the stage…), which `renderInRoom(<Stage />)` (`testing/factories/room-render.factory.tsx`) renders over the real room session on the fakes, once I'm seated; the page's own test keeps what crosses its areas (the seat, joining, the activity putting a stream on the stage, the room's errors). An area's own tests and stories give it a session from `aRoomSession()` (`testing/factories/room-session.factory.ts`) through `RoomSessionContext`, with no store behind it. What decides (the model, the hooks, the services) is tested in its own unit. They run on a fixed fake clock (`onFakeClock()` in a `beforeEach`, and `clockUser()`, a `userEvent` that moves it); a delay is passed with `pass(<the app's constant>)`, never waited out. A stream starts as a person starts it, through `startFrom()` (`testing/factories/stage-steps.factory.tsx`): its button on the stage, or, with nobody live, the row of Go live's menu. From `features/room/components/stage/stage/stage.component.test.tsx`: Ana and Bruno share, and once my stage has been still for a second, the page tells the API whom I watch.

```tsx
it("reports whose stream is on my stage, once it settles", async () => {
  const server = await anaAndBruno();

  await pass(REPORT_STILL_MS);
  await waitFor(() =>
    expect(server.myWatch).toEqual({ sharerId: 3, kind: "screen" }),
  );
  expect(watchCalls(server)).toHaveLength(1);
});
```

The page, the hooks, the client and the room's logic all run for real; only the network, the video and the clock are fake. Hooks with logic of their own (the LiveKit connection, the room's hooks in `features/room/hooks/` and the session's in `features/room/stores/room-session/hooks/`) also have tests that render them alone (`renderHook`).

## The style check

A test may read a stylesheet (ADR-0102), but in jsdom its text says little about what a person sees, and a literal value (`#ffffff`, `44px`) repeated in tests only blocks moving the look to tokens: look values are named. What the stylesheets must promise is checked by `npm run check:styles` (`scripts/check-styles.ts`), which parses them with PostCSS and runs in the commit checks after the tests:

- **One name per token:** no custom property is declared twice in `tokens.css`; the second would silently replace the first everywhere it's read.
- **Contrast:** every text colour on every surface meets its ratio (4.5:1; faint labels 3:1), and the ink on red too; on the panel glass over a white stream (`GLASS_OVER_WHITE`, measured in the browser: measure it again when `--panel` or `--panel-filter` changes), the words and the glass's own quiet grey (`--text-muted-glass`) too; and on a drawer's glass over the stage's light at its brightest (`DRAWER_OVER_LIGHT`, measured the same way, again when `--panel-drawer` changes), its words, quiet grey and amber at 4:1.
- **Readable size:** no text under 11 px, whether set by `font-size` or inside a `font` shorthand; except in a stylesheet marked `/* check-styles: a picture */`, whose words are part of a drawing hidden from screen readers, at the drawing's scale (the landing page's room).
- **One browser per rule:** no rule mixes `::-webkit-` and `::-moz-` selectors, since a browser drops a whole rule with a selector it doesn't know.
- **Glass:** a `backdrop-filter` is written once (no hand-written `-webkit-backdrop-filter`: the build adds it, and a hand-written one after a `var()` makes the minifier drop the plain line, so Chrome gets no blur), and only blurs (`blur()`, through tokens or not): the glass's colour darkens it.
- **Reduced motion:** `global.css` keeps the rule that stops every animation and transition for anyone who asks.

Its own test (`scripts/check-styles.test.ts`) feeds it small stylesheets that pass and fail. How the look comes out on screen is checked in a real browser, below.

## End-to-end, every feature at 1920 × 1080

Every feature of the app has numbered test cases, each written as given / when / then / must not, and **one Playwright test per case** in `e2e/`, titled by the case's id (`F-my-buttons.3 …`). They drive the whole app on its **harness** (`e2e/harness/`: the real app, the tests' fake API and LiveKit, fake people with drawn pictures, its fonts from local files so a case never waits on the internet). A scene is picked by the address (`?s=live`, `?s=empty`, …); `&crowd=1` adds eight more people watching, each arrived at their own time, so the room holds twelve (the people drawer's search, its scrolling and its order). The tests run on it built, as a site serves the app (`npm run harness:build`, then `npm run harness:preview` on http://localhost:5199, every address answering with the app); `npm run harness` serves it live, for looking at it by hand. Its options: `&still=1` holds the pictures still; `&page=home`, `&page=sign-in` (`&error=<code>` with a sign-in's error), `&page=create-account` and `&page=is-this-you` show the pages before the room, and `&page=set-up` a new member still to set up their profile (the room asked for, the guard sends them on; the fake API answers `POST /api/me/set-up` as the API does: 204 and the name saved, 409 once done, 422 for an empty name); Google's window is a stand-in there (`e2e/harness/google-window.ts`): nothing opens, and `window.__google` plays Google and the person (`signIn(me)`, `fail(code)`, `closeByPerson()`; `current` is the window the page opened, its address and size), `&google=blocked` makes the browser block it; `&held=1` holds the room's sound back until the first click; `&page=waiting` and `&page=offered` show the queue and a seat offered; `&page=request&fail=request` makes the API refuse a request; `&page=admin&withAdmin=1` adds an admin to the members (`&admin=1` signs me in as an admin, Admin's lists there too, and the API sends the name Marina hid, "Marinha"); `&page=profile` opens my profile alone (`&renames=0` with my three name changes used, `&mynames=1` with two previous names, `&myaccounts=1` with three accounts, Steam, Discord and Twitch, whose order `e2e/profile/account-order.ts` reads and changes) and `&page=person&code=P0000002` someone's (Marina's is filled in); `&images=1` gives me a picture and a banner kept with their originals, drawn photos (`testing/factories/sky-photo.factory.ts`, which the stories use too), each with older ones in Recent, and `&images=old` a picture kept before the originals (its own original, 512 × 512); `e2e/profile/profile-images.ts` draws a photo file in the page, chooses it in an image editor and drags it; `&banners=1` gives Marina a saved banner of colours (three, saved as Bars, an older kind, drawn as the blend like any other; `e2e/profile/banner-paint.ts` reads a banner's paint and the colour it shows at a place); `&comments=1` seeds comments (on Marina's, Rafa's question and her answer; on mine, Rafa's), `&comments=many` twelve on each (both profiles outgrow the window, to scroll) and `&comments=off` turns mine off; `&router=browser` runs the app on the browser's own history, so the back button is tested; `&as=none` signs in someone not let in yet; I joined before profiles with nothing of my own, so the room would invite me to set mine up: the harness answers that invite before the app starts, unless `&invite=1` asks to see it; `&searches=used` makes the search's limit refuse "ma"; `&profiles=slow` makes someone's profile come 1.2 s late (a card waiting for it); `&me=down|fail|later` answers the check of who's signed in with no answer, a 500, or no answer for two tries then the member; `&long=1` gives the people long whole names (Marina is "Maria Eduarda Albuquerque Santos", the longest a name can be, Rafa "Pizza com Fruki", me "Henrique Brauveres"), and `e2e/support/names.ts` checks a name cut at its cap (`expectCut`), whole (`expectWhole`), and its tooltip, popping and sitting on the name (`expectTipOnRest`). Its fake API pushes every change to the page as the API's events (`window.__server`, then `tell()` or `send()`), and run at one size, Full HD, 1920 × 1080 at 1× (`e2e/support/sizes.ts`). 1280 × 720 is checked by hand on staging, and a monitor on its side (1080 × 1920) by hand with the browser checks when a change needs it.

No phone runs the cases: phones get only the phone notice, a static page, so its cases are proven by unit tests titled by their ids (`it("F-phone-notice.1 …")`): a unit test titled by a case counts as that case's test, as an e2e test does.

What the tests share lives once in `e2e/support/`, one module per concern; an area's own file (`e2e/stage/stage.ts`, `e2e/settings/settings.ts`, …) keeps only what's specific to it:

- `open.ts`: opening a scene, settled on conditions (the room up, its picture playing, nothing moving), and waking the stage's controls.
- `geometry.ts`: an element's box (`boxOf` fails when it isn't on the screen), boxes compared (`inside(inner, outer)`, `overlap`), their centres, the window.
- `pointer.ts`: the mouse and keyboard as a person uses them: `pointAt` (scrolled to first), `clickAt`, `restOn`, `pointAway`, `overPicture`, `tabTo`.
- `screen.ts`: what reaches the screen: `shownOpacity` (times its ancestors'), `onTop`, and `patchOf`, a patch of a screenshot measured.
- `harness.ts`: the harness's knobs: people starting and stopping, the room's sound unlocks counted, a stream of another shape or width, a voice turned on, a comment arriving on my profile (`commentArrives`); Marina and Rafa have drawn photos (`harness/photos.ts`) and Ana and Bruno their initials, so a scene shows both kinds of face, and the video room's state (`videoRoom`: how many the page opened, whether the last was left), so a test proves the call never dropped. A fake voice really speaks (a tone on its talking pattern), my mic too (in phrases with silences, through my noise gate, as LiveKit runs it), and `window.__xoveSounding(who)` says whether a voice sounds as a listener gets it.
- `cue.ts`: the talking cue against the sound, on every frame (`recordCue`, `cueAgainstSound`: lit within 0.2 s of each start, out 0.15–0.5 s after a silence, never out while it plays: sized to the fake voice's 260 ms beat, so a case proves the cue follows the voice beat by beat, while the milliseconds are the unit tests' on a fake clock), each cue layer's look per frame (`recordCueLooks`, a layer per target; one recording at a time), and a ring's colour from its shadow (`ringColours`, resolved from the tokens).
- `stage.ts`: the stage, its picture, its buttons, whether its controls are shown, the tooltip on show.
- `zoom.ts`: `zoomTo(page, percent)`, the page laid out as the browser zoomed to that much lays it out on the 1920 × 1080 screen (a window of 1920 / Z × 1080 / Z CSS pixels).
- `timing.ts`: the times a case may spend, named once (the app's own constants); `untilStill`, waiting until nothing finite is moving; and the page's clock held (`holdClock`, `runTimers`, `releaseClock`), for a case that checks _when_ a timer fires, or waits out a timer: while it's held no timer fires, so the moment is exact however busy the machine, and `runTimers` jumps it on, firing what's due at once instead of waiting (it also stops the page's frames, so clicks and `untilStill` come after `releaseClock`; CSS transitions keep the real clock). Real time is spent only where a late wait can't fail the case: waiting for nothing to happen, or a real voice's sound.
- `looks.ts`: the looks a case checks, by the app's token names, resolved by the page into computed values. Sizes the code gives as numbers, at 1× (`APP_PX`, and the drawer's row and card, `ROW_AND_CARD_PX`); an element's width (`widthOf`) and type (`typeOf`: its size, family and weight). A case may resize the window inside its test (`page.setViewportSize`) to check the room's scale, as F-app-shell.19 does.
- `glass.ts`: the glass rule (design sheet, "glass fades itself, never its parent"): every shown glass under a parent that would leave its blur nothing to blur, now or on every frame of an action (`glassUnderBreakingParentsWhile`).
- `observe.ts`, `still-moment.ts`, `awake.ts`, `track.ts`, `frames.ts`, `state.ts`, `records.ts`: recording an action, the still moment its records are taken at, the stage's controls kept up while it waits, frame by frame, reading the frames, and where a case's records go (a repeat's apart, to compare the runs).
- `track-live.ts`: elements recorded on every animation frame by their selector, found again on each frame, so what appears or leaves during a motion (a drawer mounted on its click, a card replacing a row) is seen: each one's box, opacity reaching the screen, background, phase and the CSS transitions it's in (a glide is seen by its running transition, even when a busy machine skips frames). The people drawer's and a card's motion checks read them (`e2e/header/drawer-motion.ts`), and so do the bell list's, which grows from its corner (`e2e/header/corner-motion.ts`: the corner fixed, the size only growing or shrinking, the content hidden while it moves). A popup's glass counts as shown only once it's bigger than its two hairline borders: rolled up, before its first frame of growth, it's those alone.
- `fixtures.ts`, `coverage.ts`, `random.ts`, `hush.ts`: the `test` every case imports. Every page it opens draws `Math.random` from one seed, so a roll (the banner's dice) reads the same each run, as the fixed clock does, and has a switch that hushes the fake voices while a record is taken (the gains a tone feeds into a stream; the app's own, its noise gate's, are left alone). So the comparison with another version never sees a lit voice cue: the cues are checked frame by frame in their own cases. With `E2E_COVERAGE=1` it records the app's files the case ran (Chromium's coverage of its functions, read back through the build's source maps) to the case's `files.json`, from which a runner can pick the cases a change reaches.

**Copying:** a case that clicks a copy button grants its page the clipboard first (`page.context().grantPermissions(["clipboard-read", "clipboard-write"])`): headless Chrome otherwise holds the write, and no toast comes.

- `harness-build.ts`, `global-setup.ts`: a built harness older than the app it's built from is refused before any case runs, saying how to build it.

Each test opens a scene (`e2e/support/open.ts`: the clock fixed, the pictures still), and records its action with `observe` (`e2e/support/observe.ts`): the named elements' state before and after (shown, where, how they look, what a screen reader hears), every animation frame while it happens, and a screenshot after. The state and the screenshot are taken at a still moment (`e2e/support/still-moment.ts`), the same on every run: the page unchanged for half a second (so a result shown after a short wait is in; inline styles, which a meter or a position moves all the time, and attributes written again with the value they had don't count), nothing moving, every video showing a picture, the endless animations held at their start (and drawn so: two rendered frames, counted by a `ResizeObserver`, which a held page clock doesn't stop), and every voice silent with its cue out (the fake voices hushed while it's taken: `e2e/support/hush.ts`, on every page the tests open). While a record waits for that moment, the stage's controls shown when it began are kept up, as a hand resting on the mouse would (a pointer move where the pointer is, every second: `e2e/support/awake.ts`); otherwise a slow machine's wait would outlast their 2.5 s and catch them fading, or start the action with them gone. During the action nothing is sent, so a fade there is seen. Two runs of the same code record the same thing, so what differs from another version is a change. With `E2E_STRIP=1` (a rerun of what failed) it also takes one before and a strip of screenshots through the change, for the eye; a failed case keeps the screen it failed on. `blinks`, `drift` and `transitioned` (`e2e/support/frames.ts`) turn the frames into "must not" checks: an element that must stay never dims or disappears, never moves. The checks are `expect.soft`, so a test records everything and reports every failure. Fourteen browsers run at once, measured on the development machine (`E2E_WORKERS` sets another number), with no retries: a test that passes and fails on the same code is fixed. `E2E_OUT` says where the records go; `E2E_BASE_URL` runs the same tests against another copy of the app, and `E2E_DEV=1` on the development server.

## Pictures and sizes

jsdom has no real layout, so how each screen looks is checked in a real headless browser: the [design sheet](design.md)'s pictures are shot from the running app, with fake people and moving pictures, at every size the design sheet lists (desktops, vertical monitors, a narrow window, and the screen phones and tablets see). A visual change retakes them in the same pull request, and compares them with the design it was drawn from. What a headless browser can't do (Safari, real fullscreen) is checked by hand.

## Test rules

Every test earns its place, and runs alone, in any order, fast.

- **Useful:** a test protects a behaviour that matters and could break; a failure means a real bug. Where what a person sees is the behaviour, it's checked (the stylesheet, a class name or the computed style may be read) against a named value, never a literal (`#ffffff`, `44px`) repeated across tests (ADR-0102); no props echoed back, no tests of the fakes rather than the app, no "renders without crashing", no two tests for the same behaviour. A test of removed code leaves with it.
- **One test file per file with logic**, beside it, named the same. A test keeps its own code and values, and uses the app's constants, types and enums where a value already has a name. Logic is tested where it lives, as plain functions; a page's tests check only the wiring, split by feature.
- **Read the page as a person does:** roles, names, labels, `aria-pressed`, `aria-expanded`, `aria-disabled`, `userEvent`; and where that isn't enough, class names, markup structure or a `data-*` attribute (ADR-0102).
- **Its own data and its own setup, the most important rule:** each test builds what it needs (people from factories, its own fakes, its clock, its storage) in the test, or in a `beforeEach` that builds it fresh; never once for a whole file, never in a `beforeAll`. Every test passes alone, first, last, or alongside any other.
- **Clean after every test, by the setup, not the test:** `testing/setup.ts` clears the page, storage and cookies, puts back real timers, the media queries and the fake LiveKit, removes the stand-ins a test defined for what jsdom lacks (fullscreen, touch points), puts back the page's title, head and root element, the devices and the canvas, and calls the reset of every piece of the app that keeps state between renders (the toast's store, the floating store with the tooltip's warmth, the install prompt); Vitest itself puts back every spy, stubbed global and variable (`restoreMocks`, `unstubGlobals`, `unstubEnvs`). Nothing is restored inside a test's body, where a failure would skip it. A new piece of shared state gets a reset beside it, called there, and a pair of tests in `testing/setup.test.tsx`.
- **A new order every run:** the tests in each file are shuffled on every run, so a test that leans on another fails at once. The run prints its seed (`Running tests with seed "…"`); `npm test -- --sequence.seed=<seed>` replays that order.
- **Each file in a fresh context, with its own fake browser:** the tests run on Vitest's `vmThreads` pool (`vite.config.ts`). Each test file gets a fresh context and its own fake browser (jsdom); the tests inside a file share it, so the setup puts back every piece a test can change after every test: the page and its head (with its title), the root's and body's attributes, the address, storage and cookies, the media queries, the devices, the canvas, fullscreen, real timers, and the process's environment. Each reset is proven by a pair of tests in `testing/setup.test.tsx`, and a test that passes alone but fails after another is a missing reset, fixed in the setup, never in the test. Across files only Node's own objects are shared (`process.env`, `fetch`, `Headers`, `Response`, `AbortController`, `URLSearchParams`), so a test changes them only through `vi.stubGlobal`, `vi.stubEnv` or `vi.spyOn`, which the runner puts back. The tests use half the cores on a machine with 8 or more, so a heavy file isn't slowed by the others, and all but one on a smaller one (a 4-core CI runner gets 3, as before). Measured on 2026-11-23 (16 cores): about 11 s for 1,477 tests, the slowest file 2.3–2.5 s, against 42.3 s with a new process for each file (and with all 16 cores in use, the slowest file reached 3.4–3.7 s). happy-dom was tried as a lighter fake browser (27 s alone, 7.4 s with `vmThreads`), but 8 tests broke where it differs from jsdom, and it's one more dependency.
- **No waiting by guess:** a test waits for a condition (`findBy`, `waitFor`, `expect.poll`, auto-waiting), never a sleep "to be safe". Where the behaviour is a time (a debounce, a hover rest, a hold, an idle fade), the test spends exactly that time, named by its constant: on fake timers wherever the timer can be faked (every unit and page test; `onFakeClock()` for anything that shows a time), in real time only for what a real browser animates on its own clock (ADR-0102). `findBy` and `waitFor` give up after 1 s in jsdom, and move fake timers along by themselves: a test that needs longer is waiting in real time.
- **Fast:** a test under about 100 ms, a file under about 3 s (± 0.2 s), the whole suite in about 10 s; a file that grows past that splits by feature, so the workers share the load.
- **A flaky test is a bug:** fix its cause (usually time or shared state); never re-run it to pass.
- **End-to-end only where a browser is needed:** a rule, a calculation or a state change is checked in a unit test; an end-to-end case is for what needs a real browser (layout, motion, focus, the real audio, the whole app wired together).

These rules hold across the app ([Architecture](architecture.md#how-the-code-is-organised)). Every test passes alone and shuffled, builds its own data and setup, and never waits in real time.

## Running them

```bash
cd app
npm test                 # once, as the checks do (shuffled; prints its seed)
npm test -- --sequence.seed=<seed>   # the same order again
npm run test:watch       # again on every save
npm run check:styles     # one name per token, contrast, per-browser rules, glass, reduced motion
npm run test:alone       # every file, then every test, run alone (slow; before a PR that changes tests)
npm run test:storybook   # every story in headless Chromium, with the accessibility checks
npm run storybook        # Storybook on http://localhost:6006
npm run build            # type check, then the production build
npm run harness:build    # the harness, built for the end-to-end tests (about 2 s)
npm run e2e              # every feature case at 1920 × 1080, on the built harness, which it serves itself (a server already on its port stops the run)
npm run e2e -- --project=desktop-1080 e2e/pages/   # one size, one folder
```

## What a good test here looks like

- Named after the behaviour, as a sentence: `"ends the stream when the browser's own Stop sharing bar is used"`.
- Arrange, act, assert, separated by blank lines.
- Asserts on what a person sees (text, roles, names) or on what the app sent, not on internals.
- No sleeps: `findBy…` and `waitFor` for what comes later, `onFakeClock()` when time matters.
- A call the app makes after a render (a fake's `toHaveBeenCalled…`) is checked inside the `waitFor`, next to what it waits for, not right after it: on a slow machine it can land a moment later.

## Before opening a pull request

```bash
cd app && npm test && npm run check:styles && npm run build
```

If that passes, the checks' unit test and build stages will too.
