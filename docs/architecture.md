# Architecture

How the web app is built: its modules, its routes, how the room keeps its state, how it talks to the API and to LiveKit, and how it picks a layout for the device. How screens and cameras are sent and played is in [Media](media.md); how everything looks is in the [design sheet](design.md). The API (its endpoints, the room's rules, the data and its security) is in [`xove-api`](https://github.com/Hbrauveres/xove-api/blob/main/docs/README.md).

## Its place

```mermaid
flowchart LR
  B[Browser<br/>this app] -->|/api/*, same origin| A[xove-api]
  B -->|token from the API| L[LiveKit]
  B -.->|video, WebRTC| L
```

A single-page app (React 19, TypeScript, Vite, React Router, CSS modules) built to static files. It holds no secret and reads no setting: who you are, what you may do and which streams are live all come from the API at run time; the video comes from LiveKit, a WebRTC server that receives each stream once and forwards it to every viewer.

## Modules

Everything is in `app/src`:

| Folder | Owns |
| --- | --- |
| `features/home/` | The sign-in page (`components/home-page/`: the pitch, a sign-in's error in words from `utils/sign-in-error.util.ts`, Continue with Google as a link on `Button`'s white look), Google's mark (`components/home-google-mark/`, its paths and colours in its `constants/`) |
| `features/request-access/` | Asking to join (`components/request-access-page/`: the mark, the form or the wait, who's signed in on `PersonRow`; an approval arrives as the event stream's `access.updated`), the form (`request-access-form/`, its sending in `use-access-request`, a refusal in `ErrorNotice`) and the wait (`request-access-waiting/`, "Waiting for approval" a soft `LabelPill` in an `<output>`) |
| `features/admin/` | Admin, its own data: the store (`stores/admin-store/`: both lists, one action at a time, its error kept, both reloaded after each, and following the event stream while the page is open; read through `use-admin`, a store per visit), the page (`admin-page/`, over the room as a layer or alone under the room's header: `place`), the requests (`admin-requests/`, each `admin-request-card/`), the members (`admin-members/`, each `admin-member-row/`, its name a `NameButton` to their profile, Remove asked first in `admin-remove-confirm/`) |
| `features/profile/` | Profiles, one screen at `/u/:code` (`components/profile-screen/`, a code in any case; "No one has this code"), over the room or alone (`place`), choosing mine (`my-profile/`: as others see it, each piece edited where it is; my profile through `use-my-profile`, which also saves my accounts, the open piece through `use-piece-edit`, saved alone) or someone's (`someones-profile/`, read only); the profile (`profile-view/`: the banner behind the top, the name and the day they joined, About; Find me on and the Profile code card `profile-code-card/` at the left, on borderless `SoftCard`s; on mine, my pieces in its slots); my pieces: a piece edited in place (`profile-piece/`, the name's `profile-name-piece/` with its limit `profile-name-field/`, About's `profile-about-piece/`), a section not set yet (`profile-empty-box/`), the images' round button (`profile-image-control/`): the picture's opens its popup (`profile-image-popup/`, its look `profile-image-look/`, its crop `profile-image-crop/` with the zoom row `profile-crop-zoom/`), the banner's its editor (`profile-banner-editor/`, #291: the draft in `use-banner-draft`, nothing saved before Save, then an upload or a removal and the look in `saveSteps`; its cover `profile-banner-cover/` with the dots dragged in `use-dot-drag`, the Colours tab `profile-banner-colours/` of `profile-colour-row/`s, the Image tab `profile-banner-image/`, whose image is placed on the cover itself, `profile-banner-crop/`, with `profile-crop-overview/`); a crop's view (`hooks/use-crop-view`) and its maths (`utils/crop-rect`) shared by both crops, the accounts (`profile-account-list/`, each `profile-account-row/`, added or changed in `profile-account-dialog/` with `profile-network-picker/`, removed after `profile-remove-question/`); the comments (`profile-comments/`: the card, its state in `use-profile-comments` following `comments.changed` and the card's steps in `use-comments-card`; each thread `profile-comment-thread/` of a comment `profile-comment/` and its replies, one level; writing in `profile-comment-box/`, Delete asked first in `profile-comment-delete/`, the card's foot `profile-comments-acts/`); the rules a name, About and an account follow (`utils/name-check.util.ts`, the API's own) |
| `services/image-service/` | A picture or banner from a file: only PNG, JPEG or WebP up to 5 MB, opened, then cropped on a canvas to its size and sent as a JPEG, or a PNG when it has transparency |
| `features/room/stores/room-store/` | The room's store, a unit: the room as data (`room.model.ts`: people by their code, streams, who watches whom, arrivals, the seat, the activity, my streams' steps, changed by pure functions), what the room shows (`room.selectors.ts`), and `RoomStore` (`room.store.ts`): the one place the room follows the event stream (a snapshot applied whole, each event by `room-events.util`, the seat by `seat-said`), the seat asked for, the video room joined, and the room's actions sent; its hooks `use-room-store` (the store, the room, the video) and `use-room-seat` (the seat and its actions), and the helpers only it uses in `utils/` (the streams, the API's answer, the activity's events, a sharer's feed, keeping the same record, waiting for a seat) |
| `features/room/stores/room-session/` | The room once I'm in, shared with its areas through a context (`RoomSessionProvider`, read with `useRoomSession`): one hook gathers the room from the store (`use-session-core`: what the room shows, `use-room-view`; what I send, `use-my-sending` with my streams, their settings through a queue, the camera's preview and switch, changing the window; keeping my streams and the API in step, `use-stream-sync`; my voice, `use-my-voice`; the activity, `use-activity-feed`; the camera remembered), and one shapes each area's part: the stage's (`use-session-stage`: who's on it, the watch report, who watches, my buttons' controls), the header's (`use-session-header`: the activity, the people, my account), the settings panel's (`use-session-settings`, its open state from `use-settings-open`); the ambilight's settings, remembered (`use-ambilight`). The areas read their part; the pieces inside them keep their props |
| `features/room/hooks/` | The room's hooks several pieces share: who's big (`use-stage`), what I hear and what's downloaded (`use-hearing`); whether the keyboard was used last (`use-keyboard-last`); a track played in a video or audio element at this browser's volume (`use-played-track`), the settings' anchor the controls hand the stage (`use-settings-anchor`), Go live's width (`use-go-live-width`); a sound's slider opened by a rest of the mouse and closed on leaving (`use-hold-or-rest`), the previews' rows on their layer (`use-preview-tray`), what's fullscreen (`use-fullscreen-element`) |
| `shared/hooks/` | Hooks the whole app shares: the time now, ticking (`use-now`: the room's activity and the can't-reach page's countdown); opening a profile or Admin, over the room when it's there, alone otherwise (`use-open-screen`, with the room underneath read by `utils/underneath.util.ts`) |
| `services/event-stream-service/` | The tab's event stream: one `EventSource`, its events typed and replayed to late listeners (`events$`, rxjs), reopened with growing waits ([The room's state](#the-rooms-state)) |
| `features/room/utils/` | The helpers several of the room's pieces share, each with its test beside it: the stage pick, hearing, a person's id and name, the first name, an activity event in words, the light's grid; a sound's icon, the full room's message (`full-room`, from the stream places), whether a preview has a row and what in it takes Tab |
| `features/room/types/`, `features/room/constants/` | The room's types (the room as data, a person, a stream, a sharer, the activity, the shared hooks' inputs) and its constants (the seat's retry, the activity kept, the room's messages, a slider's rest and leave, the previews' layer, the stream's words) |
| `features/room/components/stage*/` | The stage, in small pieces, each with its test and stories: the stage itself (`stage/stage/`: its box, in the picture's shape), the player (`stage/stage-player/`: the frame, and in it the picture's layer (`stage/stage-picture-layer/`, the view's size and place) holding every control over the picture, so they sit on it whatever its shape; a hook each for the controls fading when the mouse rests, fullscreen, where the settings open, the quality asked of the big stream, going to my stream when I start one, and what fits the picture (`use-picture-fit`: its width, `use-picture-width`, and Go live's, which Go live reports through `features/room/hooks/use-go-live-width.hook.ts`; what folds into "…" and my own row's size and place, `use-row-fold` from the plain `row-fold.util`; whether the small view fits)), what plays (`stage/stage-view/`, `stage/stage-picture/`, `stage/stage-screen-video/`, `stage/stage-facecam/`, `stage/stage-notice/`), the light round it (`stage/stage-light/`, its maths in its `utils/`), the empty stage (`stage/stage-empty-stage/`: the corners, the neon, the room's own Go live, the scene's shift with the pointer; its scene `stage/stage-empty-scene/`, the grid, the eye and the horizon in CSS, nothing drawn per frame), the bar of controls (`stage-controls/stage-controls/`): over someone else's stream the viewer bar (`stage-controls/stage-viewer-bar/`: what I hear at the left, each sound `stage-controls/stage-viewer-sound/` on the one sound button `stage-controls/stage-sound-button/`; my mic or Go live at the right, `stage-controls/stage-viewer-me/` (my mic the one `stage-controls/stage-my-mic/`, in my own row too) and `stage-controls/stage-go-live/`, its rows `stage-controls/stage-go-live-rows/` in the bar's one menu box `stage-controls/stage-bar-menu/`; while the browser holds the room's sound, `stage-controls/stage-unmute/` in the sounds' place; on a narrow picture "…", `stage-controls/stage-more-menu/`, holding what folded, a folded sound `stage-controls/stage-more-sound/`), over my own my round buttons (`stage-controls/stage-player-buttons/`, each stream `stage-controls/stage-stream-button/`, a live one's drop-up `stage-controls/stage-stream-quick/` with what's shared `stage-controls/stage-screen-source/`, which the settings use too); the fullscreen button (`stage/stage-stage-overlay/`) and, while the small view is folded, the button that opens it (`stage/stage-small-view-button/`); the row under it (`stage-info/stage-info/`: who's on the stage `stage-info/stage-now-watching/`, the other streams `stage-info/stage-also-live/` with each preview `stage-info/stage-live-preview/` and the places taken `stage-info/stage-places/`; a preview's row of buttons on its own layer over the page, `stage-info/stage-preview-tray/` and `stage-info/stage-preview-tray-row/`, its sounds `stage-info/stage-hear-toggles/` with `stage-info/stage-sound-drawer/` and `stage-info/stage-sound-slider/`) and what I hear (`stage/stage-sounds/`, `stage/stage-voice-audio/`). The controls hand the stage their cog and row through a context (`features/room/hooks/use-settings-anchor.hook.ts`), so the settings open over them; nothing searches the page. The view keeps the small view's place for the visit; its Hide folds it into the corner button with one move (`stage/stage-player/`'s `use-fold`, none with reduced motion), the focus following; on a picture too narrow for it, it folds by itself, quietly |
| `features/room/components/settings/` | The settings, an area of the room (ADR-0106), each piece with its test and stories: the panel (`settings-panel/`: the browser's own non-modal `<dialog>` on the shared Panel, its ✕ and Escape; a hook each for sliding in and out, the cue from a live button, the camera's preview while the Camera tab shows, and giving the focus back), the tabs (`settings-tabs/`: the shared `Tabs`, each tab given only what it uses), `settings-screen-tab/`, `settings-camera-tab/`, `settings-voice-tab/` (its switches, the mic's level), the quality and mode pair (`settings-quality-mode/`), the camera's preview (`settings-camera-preview/`, in the stage's `stage-video-frame/`; its problem an `<output>`), the mic test (`settings-mic-test/`: the threshold slider and Test) and a tab's one line (`settings-hint/`); their types and the tabs' list in the room's `types/` and `constants/` |
| `features/room/components/` | The room's pieces, in area folders (`room/`, `header/`, `queue/`, `stage/`, `stage-controls/`, `stage-info/`), the area in each name, each with its test and stories: the page (`room/room-page/`: my seat or the room laid out, the devices listed from the waiting room on, the sound unlocked by the first click or key, when the room can show), the room's error line (`room/room-error/`: under the stage, or over the player in fullscreen), the queue (`queue/queue-waiting-room/`, and the seat offer `queue/queue-seat-offer/` on the shared `Modal`, the browser's own modal dialog), the footer (`room/room-footer/`), the header (`header/header/`, placing its own pieces from the session), the header's frame, shared with a screen opened alone (`header/header-frame/`: the mark, the search in the true middle, the buttons) and that header alone (`header/header-alone/`: Enter room, the bell from `use-room-activity`, my picture), finding someone by name or code (`header/header-search/`, always open; its results under "People" `header/header-search-results/` open the full profile, Enter the first), the bell and the activity list (`header/header-bell/`, with the comments on my profile from `comment.added`; `header/header-activity-list/`), who's here (`header/header-people-button/`, each row `header/header-person-row/`, the seats `header/header-seats/`), my picture and my menu (`header/header-my-picture-button/`, `header/header-my-menu/`, with Your profile and Admin, which open over the room); someone's profile popup (`room/room-profile-popup/`, opened through `use-profile-popup` from a row, the stage's face and name (one place, lined up above the stage's details), a preview's label or the watchers; its name grows it into the full profile), who watches the stage (`stage-info/stage-watchers-pill/`, its list `stage-info/stage-watchers-list/`) |
| `shared/stores/floating-store/` | What floats, one thing on screen at a time: `useFloating` tells the store a piece is open and its kind (opened by a click or the keyboard, opened on a mouse rest, a tooltip). The store's rules decide what closes, what's inside another stays, and its one listener takes a press outside and Escape, which returns focus to the button. Each piece holds its own open state; the settings panel stays pinned and doesn't join. A layer opening over the room closes them all (`floatingStore.closeAll`) |
| `shared/components/` (floating blocks) | On that store: `dropdown/` (one piece of glass, its sections on it, unrolled by its own `use-roll`), `picker/` with `picker-list/` (a list that floats over its panel, masking what's behind it in the nearest `[data-list-host]`; a menu of `menuitemradio` options), `drop-up/` and `drop-up-row/` (a labelled `fieldset`; its gestures can redirect to an open panel), `tooltip/` (the app's only tooltip, on its own layer, describing its control for screen readers; it follows its control on every frame while shown, sits `beside` a list's option, and with `cutOnly` shows only for a cut name). A redirected drop-up (the settings open) follows every rest, closing what's opened first (`floatingStore.closeOpened`). `picker/` and `drop-up/` can be told to be open (`open`, `onOpenChange`); `cue/` is how a control is pointed at |
| `shared/components/` (the design system) | One block per purpose (ADR-0094), each with its test and stories: `button/` (primary, danger, ghost, soft, quiet and white; a link with its look when it has somewhere to go), `slider/`, `segmented/` (real radios), `toast/` (its state in `shared/stores/toast-store/`, shown with `toastStore.show`), `wordmark/` (the mark, full or icon; its geometry, timeline and favicon in its `utils/`, read by `scripts/brand-icons.mjs` too), `panel/` and `panel-section/` (the one glass, its sections parted by a hairline), `page-shell/` (home, form, waiting, message, and wide), `field/`, `stat-pill/` and `count-chip/` (counters by space), `control-label/` (labels by space), `menu-row/` (a menu's action, a button; its menu sets its role), `modal/` (the browser's modal dialog, answering only its own Escape and closing, so a window inside a layer closes alone; `size="layer"` is a screen over the room, its bar `layer-bar/` with the back arrow), `name-button/` (a name that opens a profile, with its subtle underline), `soft-card/` (a borderless card: its title, a count beside it, a quiet line under it), `icon-button/` (the round button in two sizes, L 48 for my own buttons and M 34 for every other, and the header's and close's purposes), `action-pill/` (a button with words: XS 26, S 30, M 34 or L 44, glass, red, soft or dark, the dark one "on" while pressed), `live-dot/` (the live dot, S or M, with its glow, beating when something waits), `label-pill/` (a label: glass over a picture, a soft red status, a solid red role; S 22 px or M on a page), `person-row/` (a person: a face, the name, a quiet line, an end), `page-text/` (a page's lead under its heading, a quiet note), `tabs/` (the tabs: the sliding marker, the live dot, every pane as tall as the tallest; its keys, focus and a touch's reason in its hooks); `slider/` has a threshold variant (a line knob, a level in its track), `switch/` carries the settings row; the one slim scrollbar is `data-scroll="slim"` in `shared/styles/global.css` |
| `routes/` | Which page opens at which address, and who may open it: the root (`root/`), the route table (`app-routes/`), the screens over the room (`layer-routes/`, each in `screen-layer/`: back is one step of the browser's history, it closes what floats and leaves fullscreen, and grows from where it was opened; a profile's is `profile-layer/`), a screen alone (`screen-alone/`: its guard and the room's header), `/profile` to my code (`my-profile-address/`), the guard (`route-guard/`, its rule a `RouteRule` from `routes/types/`, decided in its `utils/route-access.util.ts`) |
| `services/xove-api-service/` | The HTTP client (`xove-api.service.ts`): one function per endpoint, the call itself and its errors as `ApiError`; the CSRF token, the headers and a failed call's words (`apiErrorMessage`: the API's, or the place's own) in `utils/`, the API's types in `types/`, its messages in `constants/` |
| `shared/stores/auth-store/` | Who is signed in (`AuthProvider` in `auth.store.tsx`, which asks `GET /api/me` when the page opens and on demand; `useAuth` in its `hooks/`). Only a 401 means signed out: out of reach (no answer, a 10 s timeout, a 502–504), `useWhoCheck` tries again after 2, 4, 8, 16, 30 and 30 s, then stops; any other answer is a failure. Each outcome is a state (`unreachable`, `failed`) with no detail of the error (`check-outcome.util`, `next-step.util`, `who-within.util`) |
| `services/app-config-service/` | The settings the server gives the app before it shows (`/config.json`, read once in `main.tsx`): today the stream places (1 to 6); a missing or broken file gives nothing, and the room falls back on the API's answer |
| `services/settings-queue-service/` | My stream's settings on their way to the API: changes one after another, a refused one put back |
| `services/preferences-service/` | Choices each browser keeps (`preferences.service.ts`): how I send a screen or a camera, the camera and mic picked, my voice's processing, how I hear a stream or a voice, the stage light; blocked storage gives the defaults (`storage.service.ts`, with the stored values' checks in `utils/preference-values.util.ts`) |
| `services/livekit-service/` | The video server, the only place that uses `livekit-client`: the adapter (`livekit.adapter.ts`: connects with the access it's given, keeps the room's state per person, takes commands), what's captured, sent, changed and heard (`capture`, `send`, `screen-change`, `screen-sound`, `voice` services), what someone sends read into plain data (`remote-media.adapter.ts`), who's speaking measured from what I hear (`speaking.service.ts` over `voice-activity.adapter.ts`, [Media](media.md#the-voice)), the noise gate's processor (which also says when my voice is sent); its helpers in `utils/` (how streams are sent, the room's state per person, the mic's problems), its types and constants beside them |
| `services/media-devices-service/` | The browser's devices: the screen picker, the cameras and mics and the mic's meter as services (they ask the browser); a phone or a tablet (`utils/is-handheld.util.ts`), the picker's request and the noise gate's maths as helpers; the stream presets in `constants/` |
| `features/phone-notice/` | What phones and tablets see instead of the app ([below](#phones-and-tablets)): its page and art in `components/` |
| `shared/utils/banner-*` | A banner of colours (#291): what a profile's banner shows (`banner-look`: the picture, the saved colours, or the colours generated from the code), drawn from numbers as one CSS background (`banner-paint`: the half-bright ground between the dots, the lights eased by strength, mixed in OKLab, the colours turned with `colour-space`), and the dice (`banner-palette`: harmonies weighted, picked in OKLCH, the places spread, the locks kept), given their random numbers so a roll can be replayed and a code always generates the same banner |
| `shared/` | What the whole app uses: the auth store, the time constants, the building blocks in `components/` (`icon`, `icon-button`, `face`, `switch`, `live-badge`, `headline`, `error-notice`), the icons' drawings, my mic's state, how long ago, a first name, the mark's two heights and where the page draws the app (`constants/`, `types/`, `utils/`), the design tokens (`styles/tokens.css`, every value the CSS uses) and the page's base rules (`styles/global.css`) |
| `testing/` | The test helpers: a fake API, a fake LiveKit, and rendering the app at a URL ([Testing](testing.md)); only tests import it |

At the top, `main.tsx` starts the app in the page's `#root` (found by `shared/utils/root-element.util.ts`, a clear error without one), `routes/root/root.component.tsx` chooses between the app and the phone notice, and `routes/app-routes/app-routes.component.tsx` holds the routes.

```mermaid
flowchart TD
  M[main.tsx] --> R[routes/root]
  R --> N[features/phone-notice]
  R --> APP[routes/app-routes]
  APP --> G[routes/route-guard]
  APP --> HO[features/home]
  APP --> RA[features/request-access]
  APP --> AD[features/admin]
  APP --> RO[features/room]
  HO --> SH[shared]
  RA --> SH
  AD --> SH
  RO --> SH
  N --> SH
  G --> AU[shared/stores/auth-store]
  RA --> A[services/xove-api-service]
  AD --> A
  RO --> A
  RO --> LK[services/livekit-service]
  RO --> D[services/media-devices-service]
  RO --> PR[services/preferences-service]
  AU --> A
  R --> D
```

Pages put the room together; components draw it; hooks own the state and talk to the API and LiveKit (the simpler pages call the API directly); the room's rules (hearing, the stage pick, the watch report) are plain functions in `features/room/utils/`, and the settings queue is a service (`services/settings-queue-service/`). Each component has its own CSS module, using the tokens in `shared/styles/tokens.css`.

## Routes

`routes/app-routes/app-routes.component.tsx` maps each route to a page behind `RouteGuard` and its rule. A profile or Admin opened from the room is a layer over it: the address changes (`/u/<code>`, `/admin`) and the history keeps the room underneath (`underneath` in its state), so the room stays drawn and connected under `LayerRoutes`; opened from a link, outside the room, the same screen shows alone (`ScreenAlone`), under the room's header.

| Route | Guard | Shows |
| --- | --- | --- |
| `/` | signed out (signed-in people are sent on) | What Xovê is, "Continue with Google" |
| `/request-access` | signed in, not a member | "You need access", an optional message, the request; a pending state that moves you in as the approval's event arrives; a declined state that lets you ask again |
| `/room` | members | The room |
| `/admin` | admins | Pending requests (approve, decline) and members (remove), over the room or alone |
| `/profile` | members | Opens `/u/<my code>` |
| `/u/:code` | members | A profile, by its code in any case, with or without its dash, over the room or alone: mine edited in place, someone's read only, with their comments; a code that finds no one says so |
| anything else | | Back to `/` |

Sign-in is the API's: "Continue with Google" goes to `/api/oauth2/authorization/google`, and the API sends you back to `/room` or `/request-access`. The guard only reads `AuthProvider`'s answer (`routeAccess` decides: show, wait, send elsewhere, or say it can't tell who's signed in, with `features/cant-reach/`'s page on every route), so a member page never renders for someone who isn't one.

### Phones and tablets

Xovê is for computers for now. `Root` (`routes/root/root.component.tsx`) decides once, before the router and `AuthProvider`: on a phone or a tablet it shows only the phone notice (`features/phone-notice/`, [how it looks](design.md#phones-and-tablets-see-you-on-the-big-screen)) on every URL, and since `AuthProvider` never mounts, the page makes no call to the API. A device is a phone or a tablet when its main pointer is a finger (`isHandheld`, the media query `pointer: coarse`); a laptop with a touch screen has a fine main pointer, so it gets the app.

## The room's state

The room page combines two sources:

- **The API** decides who has a seat and which streams are live. It tells the page each change as an event, on the tab's one **event stream**; the page asks nothing on a timer.
- **LiveKit** carries the video and knows who is connected right now.

```mermaid
sequenceDiagram
  participant R as Room page
  participant A as API
  participant L as LiveKit
  R->>A: GET /api/events (one stream per tab, kept open)
  A-->>R: snapshot (me, my seat, the room)
  R->>A: POST /api/room/enter (once)
  A-->>R: a seat, or a place in the queue
  R->>A: POST /api/livekit/token
  A-->>R: a signed token
  R->>L: connect
  A-->>R: an event per change (a stream, a seat, a person, who watches what)
  L-->>R: the tracks of the streams on screen
```

**The event stream** (`services/event-stream-service/`): one `EventSource` per tab, opened when I'm signed in and closed when I sign out. Its `events$` (an rxjs observable) gives each listener the last snapshot and the events since, then each new one, typed (`XoveEvent`); unknown events are dropped. A stream the browser drops is reopened by the browser, and its fresh snapshot replaces what was known; one it gives up on is reopened after a wait that grows from 1 s to 30 s. Who reads it: the auth store (who I am, my access), `RoomStore` (the room, my seat), the profile cache (names, pictures, profiles) and the admin page (its lists). The events and their fields are in [`xove-api`'s Events](https://github.com/Hbrauveres/xove-api/blob/main/docs/events.md).

| State | Owned by | Lives |
| --- | --- | --- |
| My seat, or my place in the queue and the seat offer | `RoomStore`, in the room's model | The API; its snapshot and `seat.updated` |
| The live streams, their settings, who watches what, who's here since when | `RoomStore`, in the room's model | The API; its snapshot and the room's events |
| Who is connected, their tracks, my own captures | `services/livekit-service/livekit.adapter.ts`, held by `RoomStore` | LiveKit |
| Where each of my streams is (off, picking, starting, live, stopping) | the room's model | This page only |
| Who's on my stage | `use-stage` | This page only |
| What I hear from each person, and what's downloaded | `use-hearing` | This page only (the volumes I start from: the browser) |
| How I send (quality, mode, the camera picked, my mic and its processing and line), the volumes I start from (a screen's sound, a voice), the ambilight's settings | `services/preferences-service/preferences.service.ts` (the ambilight's through `use-ambilight`) | The browser (`localStorage`, `xove.*`) |
| Each person's mutes and volumes, for this visit | `Stage` | This page only |
| Whether the settings are open, the setting a live button asked for and its cue, and the camera's preview | The room session (`use-settings-open`, `use-camera-preview`) | This page only |

**One id for everyone.** Everyone in the room, me included, is their profile code ("K7Q4M2XP"), which is also their identity on the video server: the access names me, the API's `code`s name the others. The code is random: it says nothing about how many people joined or in what order. "Is this me" is a comparison, and each person's colour comes from their id, the same on every screen. The room shows once I have a seat and the access has named me; until then the waiting screen says "Looking for a seat…". If the video access fails, the room opens anyway, to say why, with my account's name.

**Waiting for a seat.** The queue's rules (who's next, how long a place and an offer last) are the API's ([how](https://github.com/Hbrauveres/xove-api/blob/main/docs/architecture.md#seats-and-the-queue)). Without a seat, the waiting screen shows the place in the queue, and the API's events move it. Being here is having the event stream open: the API keeps my seat or place while it's open, and 30 seconds after it closes. If the API can't be reached when the page asks for a seat, it says so and tries again every 2 seconds until it answers. When a seat is offered, a popup counts down the seconds the API gives ("Enter room" accepts, "Cancel" leaves the queue), and the tab's title says "Your turn".

**Who's on the stage.** Each viewer picks who is big: a preview, or a live stream's line in the activity list (a camera's line puts the camera big). By default, and when the big person stops, it's the person sharing the longest (`features/room/utils/stage-pick.util.ts`). Once the pick has been still for a second, the page reports it (`PUT /api/streams/watching`), and again when a snapshot shows the API lost it (after a restart), so the people panel can say who watches whom. Only the page that's really in the video room reports, so a second tab doesn't overwrite it.

**The stream places.** How many streams can be live at once (1 to 6) is a setting of the environment, `XOVE_STREAM_PLACES`, which both the API and the web app's container get. The container serves it as `/config.json` (Caddy's templates fill it in; the Vite dev server serves the same file), and `main.tsx` reads it before the app shows. The room's model takes its places from there; when it's missing, from the API's streams answer (`places`); and when that's missing too, from the free places plus the live streams. The places' dots, "… of N live" and the full room's message follow it.

**When the API restarts.** The API keeps the room in memory ([how](https://github.com/Hbrauveres/xove-api/blob/main/docs/architecture.md#memory-and-the-database)). After a restart (or a deploy), the tab's stream opens again on the new API, whose snapshot has no seat for me; the room asks for its seat again at once, with its LiveKit connection, and registers again what it's still sending; if the places filled up meanwhile, it stops sending. Nobody has to reload.

**Reloading while sharing.** The page sees that the API lists a stream of its own that nothing sends, and ends it.

**When a sharer leaves** (closes the tab, loses the connection), LiveKit tells the API, which ends all of that person's streams ([how](https://github.com/Hbrauveres/xove-api/blob/main/docs/architecture.md#livekit)); every room drops them as the event arrives, so nobody watches a frozen picture.

## Talking to the API

`services/xove-api-service/xove-api.service.ts` is the only place that calls `fetch`:

- **Same origin, under `/api`.** In development, Vite forwards `/api` to a local API ([Getting started](getting-started.md)); on the servers, a reverse proxy does.
- **The session cookie** goes with every request (`credentials: "same-origin"`); the app never sees it.
- **CSRF:** every `POST`, `PUT` and `DELETE` copies the readable `XSRF-TOKEN` cookie into an `X-XSRF-TOKEN` header. Another site can't read the cookie, so it can't forge the header.
- **Errors** come as RFC 9457 problem details; the client throws an `ApiError` with the status and the API's `detail` as its message (or a plain fallback per status), and the pages show that message.
- **An empty answer** (an endpoint that returns nothing) reads as `null`.
- **A 401 from `GET /api/me`** means signed out: `AuthProvider` shows the home page. **Anything else** never signs out: out of reach, the can't-reach page retries on its own; any other answer, it offers Try again. No page says which error it was.

Every endpoint, who may call it and what it answers, is in [`xove-api`'s API page](https://github.com/Hbrauveres/xove-api/blob/main/docs/api.md). A web release that needs a new API field ships only once that API version is live, and the app still works without the field.

## LiveKit in the browser

`RoomStore` (`features/room/stores/room-store/`) joins the video room once I have a seat, through the adapter in `services/livekit-service/`, until the room page closes:

1. The store asks the API for a token (`POST /api/livekit/token`), which names this person by their profile code ("K7Q4M2XP", the same as in the API's answers), the room and what they may send: a screen with its sound, a camera, and a microphone (sent only alongside my screen or camera, while I turn my voice on: [Media](media.md#the-voice)).
2. The adapter connects with it, `adaptiveStream` and `dynacast` on ([Media](media.md#what-a-viewer-downloads)).
3. The adapter keeps the room's state person by person: each LiveKit event updates only the person it's about (someone talking, as measured from their sound, changes only their talking flag; a camera starting, only their camera), and anything unchanged keeps its object, so the rest of the room doesn't redraw. The page reads the store with `useSyncExternalStore`. The connection's state says "reconnecting" while LiveKit retries.
4. Leaving the page disconnects. **One connection per person:** opening the room on a second device disconnects the first.

**Sound.** Browsers block sound that starts without a click on the page, so the first click or key in the room unlocks it (`room.startAudio()`), and LiveKit plays what was silent.

Sharing a screen or a camera is in [Media](media.md).

## The stage's layout

The room has one layout, theater mode, that follows the window's size ([how it looks](design.md#the-room-theater-mode)). How the code keeps it smooth:

- **The stage never moves in the page.** Resizing changes the layout around it, so the video and a share go on without reloading.
- **The picture's shape.** `useVideoShape` reads the big video's width ÷ height from its `resize` event (ignoring changes under 1%). The stage's box takes its column's width and a height from it; the view inside takes the picture's shape in container units of the box, centred. The box is a size container, so the controls read its own width: under 360 px they're compact (a container query, not the window).
- **Fading:** the stage hides the controls after `CHROME_IDLE_MS` without a move or a press on it ([how it looks](design.md#motion)). Each glass fades by its own opacity: a fading group sets `--chrome-fade` to 0 rather than fading itself, so the glass keeps its blur; a part marked `data-stays` (a heard voice) stays. Nothing fades while the pointer rests on a control, a control's menu is open in the player (`aria-expanded`), something holds them up (the settings, my buttons' drop-ups), or a control has the keyboard's focus (`useKeyboardLast`: a click's focus doesn't count). The rule is `utils/chrome-kept.util.ts`.
- **No pull-to-refresh in the room:** while the room is open (`data-room`), the page sets `overscroll-behavior: none`, so a drag down never reloads it.
- **Fullscreen** is the browser's own, on the stage's box.

## How the code is organised

The modules above sit in the structure below, and the checks keep them there. Every component, today's and the next version's, with its pictures and its folder: [Components](components/README.md).

### The structure

```
app/src/
├── main.tsx
├── routes/       which page opens at which address, and who may open it: root/, app-routes/, route-guard/
├── features/     the product's areas: room/ (the settings an area of it, room/components/settings/), home/, request-access/, admin/, profile/, phone-notice/
│   └── room/     components/ (by area: stage/stage-facecam/, header/header-seats/…), stores/ (room-store/, room-session/),
│                 hooks/  utils/  constants/  types/  enums/   (what several of the room's pieces share)
├── shared/       what the whole app uses: components/ (the building blocks), stores/ (auth-store/), hooks/ utils/ constants/ types/ enums/,
│                 styles/ (tokens.css, global.css)
├── services/     the links to the outside world: xove-api-service/, livekit-service/, preferences-service/, media-devices-service/,
│                 settings-queue-service/
└── testing/      what the tests share: fakes/ (the API and LiveKit, each part a .fake.ts), factories/ (the sample data), setup.ts;
                  only tests import it
```

- **A unit is a folder:** a component, a store, a service or an adapter, with its code, its test beside it (`facecam.component.test.tsx`), its CSS module if it's a component, a component's stories (`facecam.component.stories.tsx`: its states in Storybook, [Testing](testing.md#storybook)), and `index.ts`: the only door other code goes through.
- **Its parts sit inside it,** as files in folders by kind: `hooks/`, `utils/` (helpers that format, build or map, each with its test beside it), `constants/`, `types/`, `enums/`, only when it has some. A part used by several units of a feature sits in the feature's own part folders; one used by several features in `shared/`'s; a service's parts in the service. A working file holds no type (its props and inputs too), named constant or helper; a function that makes calls (the network, storage, LiveKit) belongs to a service.
- **Nothing nested:** no unit inside a unit, no folder inside a part folder. A feature's `components/` holds component folders, or area folders (one level) holding only component folders, never both; each name keeps its area (`stage/stage-facecam/`), and areas of one feature may use each other's components. A path is at most 7 levels under `src/`. A feature is split by its data, not its size: about 25 components in one area is a signal to look again.
- **Names:** kebab-case with the type as a suffix: `.component.tsx`, `.page.tsx`, `.hook.ts`, `.util.ts`, `.service.ts`, `.adapter.ts`, `.store.ts`, `.model.ts`, `.selectors.ts`, `.constants.ts`, `.enum.ts`, `.types.ts`; tests `.test.ts(x)`; a fake, which stands in for a service in the tests only, `.fake.ts` in `testing/fakes/`. The entry, `main.tsx`, its test, `main.test.tsx`, and the tests' setup, `testing/setup.ts` (the test runner's config names it), keep their own names.
- **Short names:** `@routes/…`, `@features/…`, `@shared/…`, `@services/…` and `@testing/…` (in `tsconfig.app.json`'s `paths` and Vite's `resolve.alias`), never long relative paths into another folder.
- **Imports go down:** `routes` → `features` → `shared` → `services`. No feature uses another; only tests use `testing/`. The lint rule enforces the direction, and the code check the rest (below), and no file imports another component's CSS.

### The rules

- **One job per file.** If describing it needs "and", it's two files. Components about 150 lines at most, hooks and services about 200, any file 300.
- **One test file for every file with logic**, beside it, testing that file's behaviour ([Testing](testing.md#test-rules)).
- **Each building block exists once**, with variants: one icon button, one floating layer (its store, with Dropdown, DropUp, Picker and Tooltip as blocks on it: outside press, Escape, focus return, one thing on screen at a time), one face, one switch, one set of icons.
- **Tokens only:** every colour, size, duration, easing, layer and window size comes from `shared/styles/tokens.css`, sizes in rem ([Design sheet](design.md#tokens)); no other CSS file writes a value, `global.css` included. Window and box sizes are `@custom-media` names (`@media (--narrow)`, `@container (--tiny)`): browsers don't read those yet, so PostCSS turns them into plain CSS when Vite builds (`postcss.config.js`; `scripts/container-media.ts` does it for `@container`, which `postcss-custom-media` leaves alone).
- **Components never find each other through the page** (`querySelector`, labels, `data-*` used as hooks): a ref, a context, or CSS.
- **No module-level mutable state.** Hooks return stable values; effects only sync with something outside React.
- **Comments say why**, never history: no issue, spec or decision numbers in comments or test titles, in the app's code and in the tooling's (`e2e/`, `scripts/`, `.storybook/`).
- **Functions stay small and plain:**
  - at most 60 lines
  - complexity at most 10
  - nesting at most 3 levels
  - at most 4 parameters (more go in one object)
  - no `any`, no forced `!`, no `as` outside tests
  - a number other than 0, 1 or -1 goes in a named constant
  - named exports only
- **Layout:** Prettier, 120 characters. Nobody lays code out by hand.

### The checks

Every rule a tool can measure runs in the commit checks as `3 · Code checks`, on the whole app's code.

**What's exempt, and why:**
- **Tests and stories** (`*.test.ts(x)`, `*.stories.tsx`, `src/testing/`, its fakes and factories) are exempt from the size, number and escape-hatch limits. A `describe` block is long by nature, and expected values belong in the test. They keep their own rules ([Testing](testing.md#test-rules)).
- **`scripts/`** (the checks themselves), **`e2e/`** (the end-to-end tests and their harness) and **`.storybook/`** are exempt from the same limits. They're tooling, not part of the app; only the history rule reads them.
- **The copy check skips tests.** Tests repeat their arrange steps on purpose, so each one reads on its own.
- **No exemption from the escape hatches' own back door.** A comment that switches a check off (`oxlint-disable`, `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, `jscpd:ignore`, `prettier-ignore`) is a finding in app code. Fix the code instead.

| Check | Catches | Run it |
| --- | --- | --- |
| TypeScript | The build: `strict`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `noUncheckedIndexedAccess` (a value read from a list may be missing) and `exactOptionalPropertyTypes` (an optional field set to `undefined` by mistake). | `npm run build`; also through the guard |
| oxlint | Hooks' dependencies, accessibility, unused code, the import direction, the size and shape limits above, escape hatches, unexplained numbers, default exports. Two accessibility rules are set in `.oxlintrc.json`: `media-has-caption` is off, since every video and sound is a live stream with no words to caption (an empty captions track would only satisfy the rule; it comes back with real captions); and an `application` region may take the keyboard's focus (the facecam: ARIA expects an application to), as a `tabpanel` may | through the guard |
| jscpd | A block of code copied into another place (8 lines or 60 tokens, CSS included) | `npm run check:copies` |
| knip | Files nothing imports, exports nothing uses | `npm run check:unused` |
| The regular expressions | Through oxlint, as JS plugins (`.oxlintrc.json`, `jsPlugins`). **Our own rules** (`scripts/lint-plugin.ts`): `xove/regexp-from-data`, a `RegExp` whose pattern isn't fixed text (a pattern from data can be made to run for a very long time, and the commit checks' Semgrep fails it); and `xove/slow-regexp`, every regular expression checked by **recheck**, which says whether some input can make it backtrack for a very long time (ReDoS); anything but "safe", an undecided one too, is a finding. recheck's verdicts are kept in `node_modules/.cache/xove-recheck.json` (keyed by pattern, flags and recheck's version), so only a new pattern costs time; an empty cache, as in the commit checks, adds about 15 s, and deleting the file asks about every pattern again. **eslint-plugin-regexp**'s rules that find a pattern that can't mean what it says (duplicate alternatives, obscure ranges, useless backreferences, slow backtracking…), not its style rules. ESLint itself is installed only because that plugin requires it; oxlint runs the rules. `scripts/lint-plugin.test.ts` runs oxlint on a planted file of bad patterns, so an oxlint upgrade that stops loading the plugins fails there | `npx oxlint`; through the guard |
| The unused styles | A CSS module's class no component reads (a module read by a computed key, or handed whole to a helper, counts as read), and a token or custom media in `tokens.css` that no stylesheet, other token or code reads | `npm run check:styles-unused` |
| The code check | The structure's rules: folders and names, every part in its kind's folder and none inside working code, a test beside every file with logic, units in their own folders with their parts inside them, area folders one level deep, nothing nested past 7 levels, imports through a unit's `index.ts` and never up, across features or into `testing/`, any colour, size, duration, easing, layer or window size written in CSS outside `tokens.css` (zero isn't a value), no DOM queries between components, LiveKit only in `services/`, a component in a `components/` folder of the new structure with no stories, no history in comments and test titles (in `e2e/`, `scripts/` and `.storybook/` too), lines over 120 characters (Prettier doesn't wrap strings and comments), comments that switch a check off, and the tests' own rules | `npm run check:code -- <folder> --all` |
| Storybook | Every story in headless Chromium: one that throws, or breaks an accessibility rule (contrast included), fails | `npm run test:storybook` |
| Prettier | Layout | `npm run format` fixes, `npm run format:check` checks |
| The size budget | The built JavaScript and styles, compressed, against `checks/size-budget.json` | `npm run build && npm run check:size` |

**The guard and its list.** `npm run guard` runs TypeScript, oxlint, jscpd, knip, the code check and the unused styles check, and compares what they find with `checks/known-findings.json`:

- **The list is empty:** today's code breaks no rule, so any finding fails. An entry, when there is one, is what the code still breaks: counts per tool, rule and file, each naming the issue that clears it.
- **Recorded findings** show as warnings.
- **The guard fails** on:
  - a finding the list doesn't allow, in an old file as much as a new one
  - a recorded finding that's gone: lower the list with `npm run guard -- --record` in the same change
  - a list that allows more than `main`'s
- **The list only shrinks.** The one exception is the change that adds a rule to the code check: that rule's findings outside the app's folders are recorded once, with no owner yet; the issue that clears them is written on each entry. The guard knows a rule is new because `main`'s code check doesn't define it.
- **A moved file keeps its entries.** The guard compares with `main`'s list through git's renames, so moving a file isn't a new finding.
- **A tool that goes quiet fails.** If a tool reports nothing where the list expects findings (a setting lost, its output changed), that's an error, not a clean-up, and it can't be recorded. When a change really clears a tool's last findings, check the tool by hand (run it alone: it finds nothing), then take its entries out of the list by hand and record. With the list empty, this safety has nothing to watch: a tool that crashes still fails the guard, but one that quietly stops finding things (a setting lost) would pass, so a change to a check's settings shows, in its PR, the check still finding a planted problem.
- **The tools are pinned** (oxlint, TypeScript, Prettier, knip, jscpd, recheck, eslint-plugin-regexp and the ESLint it requires, at exact versions, each at least two weeks old when added). Dependabot proposes their upgrades in a PR of their own (the `checks` group). An upgrade that brings new findings fixes them in that PR, since the list can't grow.

**The size budget.**
- **Today:** JavaScript 323 kB and styles 25 kB, compressed (kB as Vite prints them), about 10% above what the app weighs today. The styles grew when every value became a token: a `var(--name)` is longer than the value it names; both grew with the profiles (the popup, the profile screen, the image crop, the comments, the header's search and bell), and with the banner editor (its card, the colour picker, the locks, the crop on the cover).
- **Over budget fails.** So does falling more than 10% under it: a lighter app lowers its budget, so the room it freed isn't quietly used up.
- **Raising a budget** is a deliberate change in `checks/size-budget.json`, in the PR that needs it, saying why.

### The state, in layers

From the edge in, each layer talking only to its neighbours:

```mermaid
flowchart LR
  AD[Services in services/<br/>API, LiveKit, devices, preferences] --> M[Room model<br/>pure functions]
  M --> ST[Room store<br/>one provider]
  ST --> SE[Selectors and hooks<br/>usePeople, useStage, useHearing]
  SE --> UI[Components]
  UI -->|intents| ST
  ST -->|commands| AD
```

The model is the room as data: people keyed by one `PersonId` (me included, as anyone else), streams, watches, hearing, activity, one state machine per stream. The components see data and intents, never LiveKit's or the API's objects.

## Repository layout

```
app/                  the web app: everything its image is built from
  src/                the modules above
  public/             the favicon (no home-screen app while desktop only)
  Dockerfile, Caddyfile, caddy/   the image: the Vite build served by Caddy, built from source
  config/             config.json, the settings the server fills in from its environment (`/config.json`)
  compose.yaml        runs the image (locally and in the checks)
  scripts/            the checks (guard, check-code, check-unused-styles, check-styles, check-size, lint-plugin: our oxlint rules; text-scan: strings and comments found without a regex), test-alone, brand-icons.mjs (the favicon from the mark's geometry)
  e2e/                the end-to-end tests, one per feature case at every size, and their harness (harness/: the app on its fakes; support/: open, observe, frames) ([Testing](testing.md#end-to-end-every-feature-at-every-size))
  checks/             the guard's list of known findings (empty), the size budget
  .oxlintrc.json, .jscpd.json, knip.json, .prettierrc.json   the checks' settings
docs/                 these pages, and the design sheet's pictures
.github/workflows/    the commit checks and the releases
```

## Security, the web app's side

- **No secrets:** the app holds none; what a member may do always comes from the API, which checks it again on every request ([`xove-api`'s security](https://github.com/Hbrauveres/xove-api/blob/main/docs/security.md)).
- **CSRF:** the header on every change, as above.
- **The image** is a static build served by Caddy as a non-root user, and every change passes a vulnerability scan of the image and the dependencies, and a static analysis of the code, before it can be merged (`.github/workflows/ci.yml`).
