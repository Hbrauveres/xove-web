# Today's app, component by component

Every visual piece of the web app **as it is today** (desktop), with a picture, what it does, where its code lives in the [structure](../architecture.md#how-the-code-is-organised), and what happens to it when the [next version](next.md) is built. The app was reorganised into that structure as it was, with no change of behaviour; this page is kept current as pieces change.

**What happens to it:** _Done_ and _Kept_ sit in their folders, written to the [rules](../architecture.md#how-the-code-is-organised), behaving as before the reorganisation. _Replaced_ means the next version brings a new piece for the same job, after the reorganisation. _Merged_ means several copies become one shared component. _Removed_ goes with phone support, which is paused: the app is desktop only for now.

Pictures: the room at 1920 × 1080, with fake people and moving pictures.

| Section                             |                                                                     |
| ----------------------------------- | ------------------------------------------------------------------- |
| [The header](#the-header)           | The bar along the top of the room.                                  |
| [The stage](#the-stage)             | The stream and everything on and around it.                         |
| [Around the room](#around-the-room) | The settings, the footer, the queue and the pages outside the room. |
| [Profiles](#profiles)               | Someone's profile over the room, and the profile pages.             |
| [Building blocks](#building-blocks) | The shared controls, and the copies that become one                 |
| [Removed](#removed)                 | Phone-only code, and what phones and tablets see instead            |

## The header

The bar along the top of the room.

### Header

<table><tr>
<td><img src="img/today/header.webp" width="720" alt="The whole bar"><br><sub>The whole bar</sub></td>
</tr></table>

The room's top bar: the wordmark at the left, the search always open in the true middle, and at the right, in order, the bell, the people button and my account button, each on one glass, 40 px. A screen opened alone wears the same bar (its frame shared), without the people button and with Enter room before the bell.

| Today                                                                                                                                                                                                  | Goes to | What happens                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `features/room/components/header/header/` (`Header`), on `header-frame/` (the mark, the search, the buttons), which `header-alone/` shares (Enter room, the bell from `use-room-activity`, my picture) | Here    | Done (#189); the search and the bell (#278); the search in the middle and the header alone (#283); redrawn in the next version |

### Wordmark

<table><tr>
<td><img src="img/today/wordmark.webp" width="150" alt="In the header"><br><sub>In the header</sub></td>
</tr></table>

Xovê's name and mark, drawn with its red corner; it animates on hover.

| Today                                                                                             | Goes to | What happens |
| ------------------------------------------------------------------------------------------------- | ------- | ------------ |
| `shared/components/wordmark/` (full and icon; its geometry, timeline and favicon in its `utils/`) | Here    | Done (#188)  |

### Bell and activity list

<table><tr>
<td><img src="img/today/activity-list.webp" width="460" alt="Opened: the list of events"><br><sub>Opened: the list of events</sub></td>
</tr></table>

What happened in the room (someone joined, went live) and on my profile (a comment, a reply, which open it), behind a bell that counts what's new since I last looked and opens the list. While the connection is down, it turns yellow and says so.

| Today                                                                                                                                                                                                                                                                                                                                                                                                                                  | Goes to | What happens                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `features/room/components/header/header-bell/` (its seen marks a hook, the comments on my profile `use-comment-notices` merged in by time, the latest event and the count in its `utils/`), `header-activity-list/` and its row, `header-activity-row/` (a button carrying its name's tooltip when it does something, #286); the words in `features/room/utils/activity-text.util.ts`, how long ago in `shared/utils/time-ago.util.ts` | Here    | Done (#189); the bell replaced the pill `header-activity-pill/` and its moving line `header-activity-ticker/`, both removed (#278) |

### Search

Find someone by name or code, always open in the header's middle; what it finds shows under it, under "People", each person with their picture, name and code (so two Marinas are told apart), or why none. A result, or Enter for the first, opens that person's full profile over the room. Escape or a press elsewhere hides the results, the words kept.

| Today                                                                                                                                  | Goes to | What happens                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `features/room/components/header/header-search/` (on the shared Search field; its asking a hook), the results `header-search-results/` | Here    | New (#278); unrolls and rolls back (#282); always open, in the middle (#283) |

### People button

<table><tr>
<td><img src="img/today/people-button.webp" width="74" alt="How many are here"><br><sub>How many are here</sub></td>
</tr></table>

How many people are here; it opens and folds the **people drawer** beside the stage (lit while open).

| Today                                                                                                              | Goes to | What happens                                |
| ------------------------------------------------------------------------------------------------------------------ | ------- | ------------------------------------------- |
| `features/room/components/header/header-people-button/` (the count and the drawer's state, given by the room page) | Here    | Done (#189); opens the people drawer (#287) |

### People drawer

<table><tr>
<td><img src="img/today/people-drawer.webp" width="320" alt="The drawer beside the stage: the seats, On screen and Watching, the waiting line"><br><sub>The seats, On screen and Watching, the waiting line</sub></td>
</tr></table>

A column at the right of the room, beside the stage (the stage keeps its width): People | Chat tabs, the seats as a glowing line and "12/20", past 8 people a field to find a name, then **On screen** (who's live, the stage's first) and **Watching** (me first, then by arrival), each person with a line ("Watching Rafa", "Watching you", "Hanging around"), and the waiting line pinned at the bottom. A row unfolds that person's card in place (one at a time; ✕, its top or Escape folds it). The up arrow, the people button or Escape folds the drawer. Chat says it isn't available yet.

| Today                                                                                                                                                                                                                                                                                                               | Goes to | What happens |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------ |
| `features/room/components/people/` : the drawer `people-drawer/`, over the session `room-people/`, the list `people-list/` (sections, order and lines in its `utils/`), `people-heading/`, `people-seats/`, `people-row/` (the unfold's steps), `people-card/` (on the shared `profile-card/`), `people-live-line/` | Here    | New (#287)   |

### My picture button and my menu

<table><tr>
<td><img src="img/today/account-button.webp" width="54" alt="My picture"><br><sub>My picture</sub></td>
<td><img src="img/today/account-menu.webp" width="280" alt="Opened, an admin&#x27;s: who I am, the ambilight&#x27;s switch and brightness, the Admin view, Your profile, Admin, sign out"><br><sub>Opened, an admin&#x27;s: who I am, the ambilight&#x27;s switch and brightness, the Admin view, Your profile, Admin, sign out</sub></td>
</tr></table>

My picture (my photo, or my initial); it opens my menu: my name, role and connection; the switches, Ambilight with its brightness and, for an admin, the Admin view under it (off by default, remembered in this browser: on, profiles also show the names people hid and a Delete on every comment); Your profile and, for an admin, Admin, both opening over the room; Sign out. On a screen alone there's no connection or ambilight: an admin's switches hold only the Admin view.

| Today                                                                                                                                                                                                                                                                                                                                        | Goes to | What happens                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `features/room/components/header/header-my-picture-button/`, `header-my-menu/` and its switches, `header-my-switches/` (on the shared Dropdown, Switch, Slider, Menu row and Person row; the Admin view from `shared/stores/admin-view-store/`); the ambilight's settings in `features/room/stores/room-session/hooks/use-ambilight.hook.ts` | Here    | Done (#189); my photo and Your profile (#278); over the room, and alone (#283); the switches their own piece, with the Admin view (#307), first in the switches since #300 |

## The stage

The stream and everything on and around it.

### Stage

<table><tr>
<td><img src="img/today/stage.webp" width="720" alt="The stage with its info row and previews"><br><sub>The stage with its info row and previews</sub></td>
<td><img src="img/today/stage-controls-showing.webp" width="720" alt="Its controls, shown while the pointer moves"><br><sub>Its controls, shown while the pointer moves</sub></td>
</tr></table>

The stream being watched, as large as the room allows, with its controls on the picture (a layer with the picture's size and place, so a tall picture keeps them on it, not on the dark around it), and the info row and previews under it.

| Today                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Goes to | What happens                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------- |
| `features/room/components/stage/stage/` (the box), `stage/stage-player/` (the frame; its controls fading, fullscreen, the settings' place, the quality, what fits the picture and folds into "…", each a hook), the picture's layer `stage/stage-picture-layer/`, `stage/stage-view/`, `stage/stage-picture/`, `stage/stage-screen-video/`, `stage/stage-notice/`, `stage-controls/stage-controls/`, `stage-info/stage-info/`, `stage/stage-sounds/`, `stage/stage-voice-audio/` | Here    | Done (#190): `Stage.tsx` split into its pieces; the controls on the picture (#247) |

### Stage light (ambilight)

<table><tr>
<td><img src="img/today/stage.webp" width="720" alt="The light around the stage"><br><sub>The light around the stage</sub></td>
</tr></table>

The stream's own colours glowing around the stage, drawn from its edges on a small canvas.

| Today                                                                                                             | Goes to | What happens |
| ----------------------------------------------------------------------------------------------------------------- | ------- | ------------ |
| `features/room/components/stage/stage-light/` (the maths in its `utils/`, the drawing a painter and a frame loop) | Here    | Done (#190)  |

### Viewer bar

<table><tr>
<td><img src="img/today/viewer-bar.webp" width="96" alt="What I hear from the person I watch"><br><sub>What I hear from the person I watch</sub></td>
<td><img src="img/today/viewer-bar-tooltip.webp" width="166" alt="A sound&#x27;s button, with its tooltip"><br><sub>A sound&#x27;s button, with its tooltip</sub></td>
</tr></table>

Over someone else's stream: each sound I hear from them (screen sound, voice) as its own round button (M 34) with a slider; a greyed one says why; my mic or Go live (an action pill) at the right. On a picture too narrow for all of it, Go live and then both sounds fold into "…".

| Today                                                                                                                                                                                                                                                                                                                                                                                                  | Goes to | What happens                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | --------------------------------------------------------- |
| `features/room/components/stage-controls/stage-viewer-bar/`, each sound `stage-viewer-sound/` on the one sound button `stage-sound-button/`, me `stage-viewer-me/` with my mic `stage-my-mic/` (the same block in my own row); while the browser holds the room's sound, `stage-unmute/` ("Click to unmute") in the sounds' place; the slider's rest in `features/room/hooks/use-hold-or-rest.hook.ts` | Here    | Done (#191); the next version's stage controls replace it |

### Go live menu

<table><tr>
<td><img src="img/today/go-live-menu.webp" width="240" alt="Share my screen, turn on my camera, settings"><br><sub>Share my screen, turn on my camera, settings</sub></td>
</tr></table>

Starts what I share, from a drop-up over the stage.

| Today                                                                                                                                                                                                            | Goes to | What happens                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------- |
| `features/room/components/stage-controls/stage-go-live/`, an action pill, its drop-up on the floating layer in the bar's one menu box `stage-bar-menu/`, its rows `stage-go-live-rows/` (on the shared Menu row) | Here    | Done (#191; its rows and box shared with "…", #247); the next version's send buttons replace it |

### More menu ("…")

<table><tr>
<td><img src="img/today/more-menu.webp" width="300" alt="'…' open on a narrow picture: Go live's rows, then both sounds with their sliders"><br><sub>"…" open on a narrow picture</sub></td>
</tr></table>

On a picture too narrow for the whole bar, an M round button holding what folded: the settings, Go live's rows, and the stream's sound and the streamer's voice together, each with its icon and its slider (disabled while muted or unheard) on the menu rows' grid. Its menu is centred on the picture. Fullscreen, my mic and my own buttons never fold.

| Today                                                                                                                                                                                                        | Goes to | What happens                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | -------------------------------------------------------- |
| `features/room/components/stage-controls/stage-more-menu/`, a folded sound `stage-more-sound/`, Go live's rows `stage-go-live-rows/`, the box `stage-bar-menu/`; what folds `stage-player/`'s `use-row-fold` | Here    | New (#247); the next version's stage controls replace it |

### Player buttons

<table><tr>
<td><img src="img/today/player-buttons.webp" width="242" alt="My stream&#x27;s round buttons: screen, camera, mic, settings"><br><sub>My stream&#x27;s round buttons: screen, camera, mic, settings</sub></td>
</tr></table>

Over my own stream: my screen, camera and mic, on or off, and the settings: round buttons, L 48, red while on. On a narrow picture they move beside fullscreen, then turn M 34; none of them folds.

| Today                                                                                                                                                                                                 | Goes to | What happens                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------- |
| `features/room/components/stage-controls/stage-player-buttons/`, each stream `stage-stream-button/`, a live one's drop-up `stage-stream-quick/` with `stage-screen-source/` (the settings use it too) | Here    | Done (#191); the next version's send buttons replace it |

### Stage overlay

<table><tr>
<td><img src="img/today/stage-overlay-fullscreen.webp" width="54" alt="Fullscreen"><br><sub>Fullscreen</sub></td>
</tr></table>

The stage's fullscreen button, round, M 34, at the picture's bottom right; it never folds.

| Today                                                 | Goes to | What happens                                              |
| ----------------------------------------------------- | ------- | --------------------------------------------------------- |
| `features/room/components/stage/stage-stage-overlay/` | Here    | Done (#191); the next version's stage controls replace it |

### Small view

<table><tr>
<td><img src="img/today/facecam.webp" width="387" alt="The camera over the screen"><br><sub>The camera over the screen</sub></td>
<td><img src="img/today/room-facecam.webp" width="720" alt="In the room"><br><sub>In the room</sub></td>
<td><img src="img/today/small-view-folded.webp" width="420" alt="Folded into its corner button"><br><sub>Folded into its corner button</sub></td>
</tr></table>

When someone shares their screen and their camera, the camera sits over the screen; it can be swapped and dragged. It's a quarter of the picture, but at least 200 px, and the picture's whole width on a picture that narrow or narrower; under 84 px it folds by itself. Hide folds it, in one move, into a round button in the picture's top-right corner, which opens it again where it was.

| Today                                                                                                                                                  | Goes to | What happens                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | ------------------------------------------------------------- |
| `features/room/components/stage/stage-facecam/` (its move a hook), the corner button `stage-small-view-button/`, the fold `stage-player/`'s `use-fold` | Here    | Done (#190, the fold #191, its size on a narrow picture #247) |

### Empty stage

<table><tr>
<td><img src="img/today/room-empty-stage.webp" width="720" alt="Nobody is live: the synthwave stage, Go live on the floor"><br><sub>Nobody is live: the synthwave stage, Go live on the floor</sub></td>
</tr></table>

When nobody shares: a red synthwave grid to a horizon, the eye of Xovê's mark as a dark silhouette on it, the viewfinder corners with the top right a flickering neon tube, and Go live (the room's own pill and menu) on the floor. Nothing lights the wall.

| Today                                                                                                                                                        | Goes to | What happens                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------- |
| `features/room/components/stage/stage-empty-stage/` (the corners, Go live, the pointer's shift in its `hooks/` and `utils/`), its scene `stage-empty-scene/` | Here    | Done (#190); the TV (static, turn-on, wall lights) replaced by the scene (#262) |

### Now watching

<table><tr>
<td><img src="img/today/now-watching.webp" width="703" alt="Who&#x27;s on the stage and live for how long"><br><sub>Who&#x27;s on the stage and live for how long</sub></td>
</tr></table>

Under the stage: whose stream it is, what it is and how long it's been live. The name opens their profile. Who watches whom is in the people drawer (#287).

| Today                                                     | Goes to | What happens                                                                   |
| --------------------------------------------------------- | ------- | ------------------------------------------------------------------------------ |
| `features/room/components/stage-info/stage-now-watching/` | Here    | Done (#191); the profile (#278); who watches moved to the people drawer (#287) |

### Also live, preview tray and hear toggles

<table><tr>
<td><img src="img/today/also-live.webp" width="404" alt="The other streams, and the free seats"><br><sub>The other streams, and the free seats</sub></td>
<td><img src="img/today/preview-tray.webp" width="452" alt="Pointing at a preview: its sound buttons"><br><sub>Pointing at a preview: its sound buttons</sub></td>
</tr></table>

The other live streams as small previews, their names on label pills (a name opens the person's profile), the places still free, and, over a preview, its own row of round buttons (M 34).

| Today                                                                                                                                                                                                                                                                                      | Goes to | What happens                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | -------------------------------------------------------------------------------------------------------------- |
| `features/room/components/stage-info/stage-also-live/`, `stage-live-preview/`, `stage-places/`, `stage-preview-tray/`, `stage-preview-tray-row/`, `stage-hear-toggles/`, `stage-sound-drawer/`, `stage-sound-slider/`; the layer's state in `features/room/hooks/use-preview-tray.hook.ts` | Here    | Done (#191; the label opens the profile, #278); the next version's people column and live preview replace them |

### My stream

<table><tr>
<td><img src="img/today/room-sharing.webp" width="720" alt="Me sharing my screen"><br><sub>Me sharing my screen</sub></td>
</tr></table>

The room while I share: my stream on the stage with my own buttons.

| Today                              | Goes to  | What happens                 |
| ---------------------------------- | -------- | ---------------------------- |
| `features/room/components/stage*/` | As above | Done (#190, my buttons #191) |

## Around the room

The settings, the footer, the queue and the pages outside the room.

### Room page

<table><tr>
<td><img src="img/today/room-watching.webp" width="720" alt="The room laid out: the header, the stage with its row, the footer"><br><sub>The room laid out: the header, the stage with its row, the footer</sub></td>
</tr></table>

While I wait for a seat, the waiting room; once I'm in, the room laid out: the header, the stage in its column, the room's error line, the footer. It holds no state: each area reads its part of the room session.

| Today                                                                                                    | Goes to | What happens                                          |
| -------------------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------- |
| `features/room/components/room/room-page/` (#192), the room session `features/room/stores/room-session/` | —       | Kept; the next version's three columns after the gate |

### Room error

The room's problem in one line (the shared Error notice), over the bottom of the middle; in fullscreen, over the player's top. It shows only when something fails (the video access, a stream that won't start), so it has no picture here; its look is the Error notice's in the [design sheet](../design.md).

| Today                                              | Goes to | What happens |
| -------------------------------------------------- | ------- | ------------ |
| `features/room/components/room/room-error/` (#192) | —       | Kept         |

### Settings panel

<table><tr>
<td><img src="img/today/settings-panel.webp" width="326" alt="Screen, camera and voice settings"><br><sub>Screen, camera and voice settings</sub></td>
</tr></table>

What I send: the screen, the camera and the voice, each a tab, with its quality and devices, and a mic test.

| Today                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Goes to | What happens |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------ |
| `features/room/components/settings/` (ADR-0106): the panel `settings-panel/` (a native `<dialog>` on the shared Panel; sliding, the cue, the camera's preview and the focus each a hook), the tabs `settings-tabs/` on the shared Tabs, `settings-screen-tab/`, `settings-camera-tab/`, `settings-voice-tab/`, the quality and mode `settings-quality-mode/`, the camera's preview `settings-camera-preview/` (in the stage's video frame, "Only you see this" a label pill), the mic test `settings-mic-test/` (the threshold slider, Test the dark pill), a tab's line `settings-hint/` | Here    | Done (#193)  |

### Room footer

<table><tr>
<td><img src="img/today/room-footer.webp" width="720" alt="The footer&#x27;s links"><br><sub>The footer&#x27;s links</sub></td>
</tr></table>

The room's footer: credits and links.

| Today                                               | Goes to | What happens                              |
| --------------------------------------------------- | ------- | ----------------------------------------- |
| `features/room/components/room/room-footer/` (#192) | —       | Kept; decided again with the next version |

### Waiting room

<table><tr>
<td><img src="img/today/page-waiting.webp" width="720" alt="The room is full: waiting for a seat"><br><sub>The room is full: waiting for a seat</sub></td>
</tr></table>

When the room is full: waiting for a seat, and the offer when one frees.

| Today                                                                                                                                                                            | Goes to | What happens |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------ |
| `features/room/components/queue/queue-waiting-room/` (its card a Panel as an `<output>`), `queue-seat-offer/` (the browser's own modal dialog) (#192; on the shared Modal, #278) | —       | Kept         |

### Sign-in

<table><tr>
<td><img src="img/today/page-home.webp" width="360" alt="The landing page"><br><sub>The landing page</sub></td>
<td><img src="img/today/page-sign-in.webp" width="360" alt="Sign in"><br><sub>Sign in</sub></td>
</tr><tr>
<td><img src="img/today/page-sign-in-waiting.webp" width="360" alt="While Google's window is open"><br><sub>While Google's window is open</sub></td>
<td><img src="img/today/page-is-this-you.webp" width="360" alt="Is this you?"><br><sub>Is this you?</sub></td>
</tr></table>

The way in, the next version's design: the landing page, Sign in and Create your account through Google's own window, and "Is this you?" for an account Xovê knew or after 3 days away.

| Today                                                                                                                                                      | Goes to | What happens   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | -------------- |
| `features/home/components/home-page/` (the landing page, its effects), `home-preview/` (the room's picture)                                                | —       | Rebuilt (#295) |
| `features/sign-in/components/sign-in-page/` (Sign in and Create your account), `signed-in-page/` (where Google comes back)                                 | —       | New (#295)     |
| `features/is-this-you/components/is-this-you-page/`, `is-this-you-person/`                                                                                 | —       | New (#295)     |
| `shared/components/entry-shell/`, `entry-card/`, `entry-card-foot/`, `entry-mark/`, `entry-lit/`, `google-mark/` (was `home-google-mark/`), `google-wait/` | —       | New (#295)     |

### Request access

<table><tr>
<td><img src="img/today/page-request.webp" width="720" alt="Asking to join"><br><sub>Asking to join</sub></td>
<td><img src="img/today/page-pending.webp" width="720" alt="Request sent"><br><sub>Request sent</sub></td>
</tr></table>

Asking to join, and the wait for an answer.

| Today                                                                                                                                                                                                                                                       | Goes to | What happens |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------ |
| `features/request-access/components/request-access-page/` (the mark, who's signed in on `PersonRow`), the form `request-access-form/` (its error in `ErrorNotice`), the wait `request-access-waiting/` (a soft `LabelPill` with a beating `LiveDot`) (#194) | —       | Kept         |

### Admin

<table><tr>
<td><img src="img/today/page-admin.webp" width="720" alt="Requests and members, over the room"><br><sub>Requests and members, over the room</sub></td>
</tr></table>

For the admin, under its head as a profile's (a dark red banner, a shield, "Admin" and its counts, `admin-head/`): the access requests and the members in soft cards, over the room (opened from my menu) or alone at `/admin`, under the room's header; a member's name opens their profile.

| Today                                                                                                                                                                                                                                                                                                                                                                                                                         | Goes to | What happens |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------ |
| `features/admin/`: its store `stores/admin-store/`, the page `admin-page/` (over the room or alone, #283; its bar was the shared Page bar, #278, now gone), `admin-requests/` and each `admin-request-card/`, `admin-members/` and each `admin-member-row/` (its name a `NameButton`, #283; "Admin" a solid `LabelPill`), Remove asked first `admin-remove-confirm/`; "3 min ago" from `shared/utils/time-ago.util.ts` (#194) | —       | Kept         |

## Profiles

Someone's profile popup, and the full profile, one screen over the room or alone (#278, #283).

### Profile popup

Someone's profile without leaving the room, from the stage's face and name, in one place above the stage's details (in the people drawer, a row unfolds the same card in place). The banner fading under the name, the picture with the name beside it (a small arrow opens their previous names), About, and the first accounts as tiles. No icons: the name, with a subtle underline when pointed at, and "+N" grow it into the full profile. Escape or a press outside closes it, and the keyboard goes back to what opened it.

| Today                                                                                                                                                                                                                                                                                                                                                                                 | Goes to | What happens                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| `features/room/components/room/room-profile-invite/`: the invite to set up my profile, once, on the shared `Modal` with a cover (my banner), my picture centred, name and code, four dashed tiles, Edit my profile and Not now; whether it's due (`utils/invite-due.util.ts`) and its answer kept in the browser (`hooks/use-profile-invite.hook.ts`, `services/preferences-service`) | Here    | New (#288)                                                                        |
| `features/room/components/room/room-profile-popup/` (its place a hook, lined up with `lineUp` when given), opened through `stage-info/stage-info/hooks/use-profile-popup.hook.ts`; on the shared `profile-card/`; profiles kept for the visit in `shared/stores/profile-cache-store/`                                                                                                 | Here    | New (#278); no icons, the name to the full profile, one place on the stage (#283) |

### The profile

<table><tr>
<td><img src="img/today/profile-screen.webp" width="720" alt="Someone's profile, alone, with comments"><br><sub>Someone's profile, alone, with comments</sub></td>
</tr></table>

One screen at `/u/<code>` (the code taken as typed; `/profile` opens mine; one nobody has says "No one has this code"), over the room or alone under the room's header: the banner (theirs, or generated from their code) fading under the name, the picture, the name and "Joined"; About; Find me on and the Profile code card on the left, Comments on the right, on borderless cards. Mine edited in place; someone's read-only.

| Today                                                                                                                                                                                                                                                                | Goes to | What happens                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------- |
| `features/profile/`: `profile-screen/` (with `profile-message/` for loading, a failure or no one with the code) choosing `my-profile/` (my profile asked once, `hooks/use-my-profile`) or `someones-profile/`, the profile `profile-view/` with `profile-code-card/` | Here    | New (#278); one screen, over the room or alone, layout B (#283); one layout for both, my pieces in its slots (#285) |

### Comments

Comments on a profile: each with its replies set in under it, one level; "Leave a comment" and Reply open a box with a round send button; Delete for its author, the owner and an admin, asked first; on mine, the "…" beside "Leave a comment" opens a menu (my menu's panel) with one switch, Comments, its bubble crossed while off, open after a flip (#300); a line joins each reply to its comment; the count plain grey.

| Today                                                                                                                                                                                                                                         | Goes to | What happens |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------ |
| `features/profile/components/profile-comments/` (its state `use-profile-comments`, its steps `use-comments-card`), `profile-comment-thread/`, `profile-comment/`, `profile-comment-box/`, `profile-comment-delete/`, `profile-comments-acts/` | Here    | New (#283)   |

### Editing my profile in place

On mine, each piece edits where it is; nothing editable shows at rest. Pointing at the name or About shows a pencil; a click turns it into its field with a round red ✓ and a ×, Esc cancelling and a click elsewhere keeping it open; saved alone. The name with its rules (and, past the third change in 30 minutes, when the next is allowed). An empty About or Find me on is a dashed box with a soft "+ Add" button, only on mine. The accounts, up to 8, each showing its grip (drag, or the arrow keys; saved on drop), pencil (its dialog) and × (asking first) when pointed at; each change saved at once. The picture and the banner each have one round button: the picture's opens [the picture's editor](#the-image-editors), the banner's [the banner editor](#the-banner-editor).

| Today                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Goes to | What happens                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| `features/profile/components/profile-piece/` (Esc in `use-escape-cancel`), `profile-name-piece/`, `profile-about-piece/` (the open piece `my-profile/hooks/use-piece-edit`), `profile-name-field/`, `profile-empty-box/`, `profile-image-control/`, `profile-account-list/`, `profile-account-row/`, `profile-account-dialog/` (on the shared Modal), `profile-network-picker/` (real radios drawn as tiles), `profile-remove-question/`; the feature's rules and words in its `constants/`, `utils/`, `types/` | Here    | New (#278); edited in place, the edit form gone (#285); the images' popup and crop step gone (#298) |

### The image editors

<img src="../images/design/profile-image-popup.png" width="480" alt="The picture's editor: the photo with its circle, the zoom, Recent and the answer row"> <img src="../images/design/banner-editor-image.png" width="240" alt="The banner editor on Image: the cover, the preview, the zoom and the answer row">

The picture's editor and the banner's Image tab (#298), one pattern: the photo on the card's cover, drawn whole past what's kept (dimmed), dragged, moved by the arrow keys and zoomed there (the zoom row, the wheel anywhere on the editor); "Drag to move" until it moves; the title on the photo. Then Recent (+ for a new file, the photos used before, the one in the editor ringed, × to forget one), and the answer: Change and a red trash on the left, Cancel and a white Save on the right. A kept photo opens where it was saved, and Save keeps only a new crop of it. Remove asks in front of the editor, acts at once, and the editor stays, empty. A photo from before the originals opens at 100%.

| Today                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Goes to | What happens                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------- |
| `features/profile/components/profile-image-popup/` (the picture's editor, `use-picture-editor`), `profile-image-stage/` (the photo area), `profile-recent-row/`, `profile-image-actions/` (the answer), `profile-crop-zoom/` (the zoom row), `profile-file-chooser/`; the editor's state in the feature's `hooks/use-image-editor` (with `use-photo-view`, `use-photo-drag`, `use-recent-images`, `use-image-removal`), its maths in `utils/crop-numbers`, `wheel-zoom`, `stage-place`, `editor-state`; on the shared Modal with its title on the cover; opening, loading and sending a photo `services/image-service/` | Here    | New (#298), in place of the image's popup and its crop step |

### The banner editor

A narrow card over the page (#291), the banner large as its cover with "Your banner" on it, then the tabs Colours and Image. **Colours:** Palette (1–3) and the dice; each colour's row (its swatch and Xovê's colour picker, its strength, a lock for each); the dots dragged anywhere on the cover, each with its place lock, a new colour's dot at the emptiest spot (#308); the cover is the blend from dot to dot. **Image:** [the image editor](#the-image-editors) on the cover, with the preview under the tabs (its window dragged, or moved where it's pressed); a photo placed there waits while Colours shows the colours. It opens on what shows; the tab saved on says what shows next; Cancel, Esc or a click outside forget it.

| Today                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Goes to | What happens                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------ |
| `features/profile/components/profile-banner-editor/` (its state `use-banner-editor`, the colours' draft `use-banner-draft`, saving `use-editor-save`; the draft's rules, the emptiest spot and what's saved in its `utils/`), `profile-banner-cover/` (the dots, `use-dot-drag`, where a dot may go in `utils/dot-place`), `profile-banner-colours/`, `profile-colour-row/`, `profile-banner-image/` (the Image tab), `profile-crop-overview/` (the preview, `use-overview-drag`); the drawing from numbers (`shared/utils/banner-blend.util.ts`, the picture `bitmap.util.ts`, the CSS background `banner-paint.util.ts`, the fade `banner-fade.util.ts`) and the dice (`banner-palette.util.ts`) | Here    | New (#291), in place of the banner's image popup; the Image tab is the image editor (#298) |

## Building blocks

The shared controls today, and the copies that become one component each.

| Block                            | Today                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Goes to                     | What happens                                                                                                                                                                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button                           | `shared/components/button/`: primary, danger, ghost, quiet (muted words, underlined when pointed at: "Use another account") and white (Continue with Google); a link with its look when it goes somewhere; `pill` for round ends (a ghost pill filled softly)                                                                                                                                                                                                                                                                                                                                                                                                                        | Here                        | Done (#188, quiet, white and links #194, pill #291)                                                                                                                                                                                |
| Slider                           | `shared/components/slider/`, and its threshold variant (a line knob, a level in its track; the mic test drew its own)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Here                        | Done (#188, threshold #193)                                                                                                                                                                                                        |
| Segmented control                | `shared/components/segmented/` (real radios)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Here                        | Done (#188)                                                                                                                                                                                                                        |
| Floating layer                   | `shared/stores/floating-store/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Here                        | Done (#187)                                                                                                                                                                                                                        |
| Picker, drop-up, dropdown        | `shared/components/picker/`, `picker-list/`, `drop-up/`, `drop-up-row/` (glass, or the panel's look in a panel, #193), `dropdown/` (one piece of glass, its sections on it, #249; from its button's start, or opening up, #278)                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Here, on the floating layer | Done (#187)                                                                                                                                                                                                                        |
| Slim scrollbar                   | Every scrollbar, written once in `shared/styles/global.css` (it was written four times, then marked `data-scroll="slim"`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Here                        | Done (#193); every scrollbar (#299)                                                                                                                                                                                                |
| Scroll thumb                     | `shared/components/scroll-thumb/`: Xovê's scrollbar drawn over the content, in a layer and on a screen opened alone; 4 px, 3 px from the edge, clear of the corners, draggable                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Here                        | New (#299)                                                                                                                                                                                                                         |
| Cue                              | `shared/components/cue/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Here                        | Done (#187)                                                                                                                                                                                                                        |
| Tooltip                          | `shared/components/tooltip/`: follows its control while shown; beside a list's option, only for a cut name (#249); saying a cut text whole, it sits on that text with an arrow, pops, and doesn't describe its control (#286)                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Here, on the floating layer | Done (#187)                                                                                                                                                                                                                        |
| Avatar                           | `shared/components/face/` (was `ui/Avatar.tsx`, `PersonAvatar.tsx`): the room's colour and initial with its rings, the account's photo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Already there               | Merged                                                                                                                                                                                                                             |
| Round button                     | `shared/components/icon-button/`, `variant="round"`: one base (glass, a soft shadow, lighter when pointed at, a red keyboard ring, 45% when unavailable, red when on) in two sizes, L 48 for my own buttons and M 34 for every other; its other purposes the header's (one glass, 40 px, round or a pill with words, #278) and close A third, `variant="tile"`: a soft square tile, 44 px, with a large icon on a card (the banner editor's dice), faded when unavailable.                                                                                                                                                                                                           | Here                        | Done (#191): the player's, the stage's, the overlay's, the mini and the toggle variants are one                                                                                                                                    |
| Action pill                      | `shared/components/action-pill/`: a button with words, XS 26, S 30 or M 34, glass, red or dark (white while on), an icon or the live dot first; Go live (over a stream and on the empty stage), and Change and Test (they were a round button with words and the mic test's own pill)                                                                                                                                                                                                                                                                                                                                                                                                | Here                        | Done (#191, dark #193)                                                                                                                                                                                                             |
| Live dot                         | `shared/components/live-dot/`: the red dot with its glow, S on a tab, M on a pill; beating on a wait ("Waiting for approval")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Here                        | Done (#193, its beat #194)                                                                                                                                                                                                         |
| Tabs                             | `shared/components/tabs/`: the sliding marker, the live dot, every pane as tall as the tallest, greyed in place when unusable; the settings' tabs. Words alone (`look="words"`) and each pane its own height, switched in four steps (`fit="each"`): the banner editor's                                                                                                                                                                                                                                                                                                                                                                                                             | Here                        | Done (#193, words and each #291)                                                                                                                                                                                                   |
| Colour picker                    | `shared/components/colour-picker/`: Xovê's own, under a swatch: the square, the hue bar, the code, 8 ready colours                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Here                        | New (#291)                                                                                                                                                                                                                         |
| Lock button                      | `shared/components/lock-button/`: a small round lock, white when locked; the banner editor's colours, strengths and places                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Here                        | New (#291)                                                                                                                                                                                                                         |
| Video frame                      | `features/room/components/stage/stage-video-frame/`: 16:9, black, 8 px corners; Also live's cards and the camera's preview                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Here                        | Done (#193)                                                                                                                                                                                                                        |
| Label pill                       | `shared/components/label-pill/`: a label, a face, an icon or a dot first, or words alone; glass over a picture (the previews' names, "Only you see this"), soft red for a status ("Waiting for approval"), solid red for a role ("Admin"); S 22 px or M on a page                                                                                                                                                                                                                                                                                                                                                                                                                    | Here                        | Done (#191, #193, tones #194)                                                                                                                                                                                                      |
| Switch                           | `shared/components/switch/`: a setting's row, 30 px, its words and the switch; my menu and the Voice tab (the tab restyled it); with an `icon`, a setting in a menu, in a menu row's type (the comments' menu, #300)                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Already there               | Merged; its row #193                                                                                                                                                                                                               |
| Icons                            | `shared/components/icon/` and its drawings in `shared/constants/icons.constants.ts` (was `stage/icons.tsx`, `room/ActivityIcon.tsx` and inline drawings)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Already there               | Merged                                                                                                                                                                                                                             |
| LIVE badge                       | `shared/components/live-badge/`: beside who's on the stage, and over my preview                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Already there               | Merged                                                                                                                                                                                                                             |
| Headline                         | `shared/components/headline/`: the big statement with its key words in the accent and in capitals (request access, the phone notice)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Already there               | Merged; request access and the phone notice on it #194                                                                                                                                                                             |
| Toast                            | `shared/components/toast/`, its state `shared/stores/toast-store/`; on a page, fixed at the window's top (`page`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Here                        | Done (#188, on a page #278)                                                                                                                                                                                                        |
| Page shell                       | `shared/components/page-shell/`: request access, the waiting room, the loading line, and the wide frame                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Here                        | Done (#188, wide #194)                                                                                                                                                                                                             |
| Modal                            | `shared/components/modal/`: a cover edge to edge at its top (rounder, no line round it), a click outside asking its holder too (#291); the browser's own modal dialog, the page behind out of reach, Tab kept inside, Escape to its holder (only the top window's: one opened inside a layer closes alone, #297); the seat offer, the profile's dialogs and the invite to set up a profile (its heading `centred` under a cover, #288); its `layer` size a screen over the room, scrolling in `layer-scroll/` under its bar `layer-bar/` (floating, then a slim strip once scrolled; the round back arrow; the bar's title, a profile's "User profile" crossing to the name; no Esc) | Here                        | Merged: the seat offer's own dialog (#278); the layer (#283); its bar and scrolling (#299)                                                                                                                                         |
| Name button                      | `shared/components/name-button/`: a name that opens a full profile, with its subtle underline when pointed at; capped like every name, whole in the tooltip when cut (#286); the popup's name and Admin's members                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Here                        | New (#283)                                                                                                                                                                                                                         |
| Person name                      | `shared/components/person-name/`: a person's whole name, capped at `--name-width` (about 20 characters) and cut with "…", whole in the tooltip when cut; `tip={false}` where its control carries the tooltip; every name in the app (#286)                                                                                                                                                                                                                                                                                                                                                                                                                                           | Here                        | New (#286)                                                                                                                                                                                                                         |
| Soft card                        | `shared/components/soft-card/`: a borderless card set apart by a soft fill, its title with a count and a quiet line; the profile's and Admin's cards                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Here                        | New (#283)                                                                                                                                                                                                                         |
| Search field                     | `shared/components/search-field/`: a magnifier, the text, an × once something is typed; the header's search and the people drawer's Find a name                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Here                        | New (#278)                                                                                                                                                                                                                         |
| Brand tile                       | `shared/components/brand-tile/`: a network's mark on a small tile in its brand colour, the only place brand colours appear                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Here                        | New (#278)                                                                                                                                                                                                                         |
| Profile card and its pieces      | `shared/components/profile-card/` (the popup), `profile-banner/`, `profile-name/`, `profile-previous-names/` (on my own, each with an ×, and "Remove all", which asks first in place, `profile-remove-all/`: "They're gone for good, for everyone." with Remove all and Cancel), `profile-accounts/` (tiles in the popup, "+N" to the full profile; rows on the profile)                                                                                                                                                                                                                                                                                                             | Here                        | New (#278); `profile-actions/` removed, the banner generated (#283); the banner drawn from its saved colours, the generated one by the same drawing (#291); hidden names only with the Admin view on, Remove all asks first (#307) |
| Person row                       | `shared/components/person-row/`: a face, the name, a quiet line, something at the end; request access's account, admin's requests and members, my menu, the people list (each drew its own); a row that does something is a button, lit like a menu row, its `tip` the cut name's tooltip (#286)                                                                                                                                                                                                                                                                                                                                                                                     | Here                        | Done (#194, the button #278)                                                                                                                                                                                                       |
| Page text                        | `shared/components/page-text/`: a page's lead under its heading, and a quiet note (each page had its own rules)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Here                        | Done (#194)                                                                                                                                                                                                                        |
| Panel                            | `shared/components/panel/`, `panel-section/`: the settings, the menus, the waiting room's card; one piece of glass, its sections parted by a hairline (#249); the dialog form hands its element to its holder (#278)                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Here                        | Done (#188)                                                                                                                                                                                                                        |
| Field, Count chip, Control label | `shared/components/field/` (one line or several, a note and a counter under it, #278), `count-chip/`, `control-label/` (the section heading gone: a part of a page starts with a soft card's title, #283)                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Here                        | Done (#188)                                                                                                                                                                                                                        |
| Menu row                         | `shared/components/menu-row/`: one action in a menu, a button with its icon and words; my menu's Your profile, Admin and Sign out, the Go live menu's three (they were two looks)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Here                        | Done (#189); always a button (#283)                                                                                                                                                                                                |
| Error notice                     | `shared/components/error-notice/`: the red-tinted box a problem is told in, on every page and over the room (it was a copied `.error` rule in both pages; request access's was a red line until #194)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Already there               | Merged                                                                                                                                                                                                                             |

## Removed

Phone support is paused, so its code went, with its tests.

| What                          | Today                                                                                                                                                                                                                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The install screen and prompt | `pages/InstallPage.tsx`, `install/`, `hooks/useInstalled.ts`                                                                                                                                                                                                                                     |
| Swipes and taps               | `hooks/useStageSwipe.ts`, `hooks/useTapToggle.ts`, `components/stage/StageDots.tsx`                                                                                                                                                                                                              |
| The phone's layouts           | The phone and sideways branches of `Stage`, `RoomPage` and `hooks/useRoomLayout.ts`; `components/room/ActivityBell.tsx`; `components/stage/StreamsRow.tsx`, `LiveFeed.tsx`, `HereCards.tsx`, `hereFor.ts`, `makeRoom.ts`; the compact Now watching; the phone half of the footer; the safe areas |
| The LIVE dot                  | `components/ui/LiveDot.tsx`: nothing used it                                                                                                                                                                                                                                                     |

### In their place: the phone notice

<img src="../images/design/phone-notice.png" width="200" alt="The screen phones and tablets see">

What a phone or a tablet sees on every page: the mark, a computer drawn from it, "See you on the big screen." and one line ([how it looks](../design.md#phones-and-tablets-see-you-on-the-big-screen)). Already in the new structure: `features/phone-notice/` (the page, and `big-screen-art/` for the drawing), chosen by `routes/root/root.component.tsx` with `services/media-devices-service/utils/is-handheld.util.ts`.

### Can't reach Xovê

<img src="img/today/cant-reach.webp" width="720" alt="Can't reach Xovê: trying again, reconnecting">

When the app can't tell who's signed in: out of reach, a countdown to its next try and "Reconnecting"; after 6 tries, Try again; any other answer, "Something went wrong" with Try again, which waits while it tries. `features/cant-reach/` (the page), shown by `routes/route-guard/` for the sign-in state's `unreachable` and `failed` (`shared/stores/auth-store/`).

Not pictured here, but listed with their area above: the stage's notices, the voice's audio element, the mic test inside the settings, the toast and the tooltip.
