# Media

How the web app sends a screen or a camera, how it plays what others send, and how the ambilight is drawn. How streams are sent lives in `app/src/services/livekit-service/` (`publish-options.util.ts`, and the services that capture, send and change them) and the browser's side in `app/src/services/media-devices-service/` (the presets' sizes in `devices.constants.ts`; which qualities are offered and their bitrates come from the app's settings), as plain functions and small classes with their own tests. The room's state and the LiveKit connection are in [Architecture](architecture.md); how the controls look is in the [design sheet](design.md).

LiveKit's defaults suit slides and voice calls: 15 fps, sharpness first, voice filters on the sound. Xovê is for games and videos, so it changes most of them.

## Sending a screen

```mermaid
sequenceDiagram
  participant P as Person
  participant B as Browser
  participant X as Xovê
  participant L as LiveKit
  participant A as API
  P->>X: Share my screen
  X->>B: getDisplayMedia (the picker)
  B-->>X: the picked screen, window or tab, with its sound
  X->>L: publish the video (one copy per quality) and the sound
  X->>A: POST /api/streams (the screen, its connection and track ids)
```

1. **The picker.** Xovê opens the browser's picker itself (`getDisplayMedia`) instead of through LiveKit, because `livekit-client` drops the `windowAudio` option. It always captures the best quality, 1080p, at the chosen frame rate (30 fps, or 60), so the sharer can raise the quality later without picking again. It can't pick its own tab (that would show the room inside the room). In Chrome, it asks the browser to stay on Xovê after the pick (`CaptureController.setFocusBehavior`), so the sharer sees that it started and can adjust it right there instead of jumping to the shared window.
2. **One click.** The pick is sent at once with the settings remembered in this browser (the defaults the first time: 1080p and Smooth for a screen, 720p and Smooth for a camera). Closing the picker leaves everything as it was.
3. **Publishing** sends the tracks to LiveKit, then tells the API, which lists the stream for everyone. Up to 6 streams are live at once (someone with a screen and a camera uses 2); with 6 live, Go live's ways to start wait: nobody is pushed out. A phone that can't share a screen offers only the camera.

**Which sound comes along:**

| Picked           | Sound sent                                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| A window         | Only that app's sound (`windowAudio: "window"`), not Discord's or the system's                            |
| A tab            | That tab's sound                                                                                          |
| The whole screen | The system's sound, without Xovê's own (`restrictOwnAudio`), so viewers don't hear their own streams back |

Sound is captured as music: no echo cancellation, no noise suppression, no automatic volume, in stereo, and sent at 128 kbit/s without silence skipping (`dtx: false`, which chops quiet moments). Whether a share has sound depends on the browser and the system: Chrome offers it for a tab, for a window where the system supports it, and for the whole screen on Windows; Firefox and Safari offer none. A screen without sound says so in its button's tooltip (with a mouse, in the settings' Screen tab), and viewers see its sound button greyed ("No sound in this stream").

**While sharing**, the settings panel (from the cog) has what's shared and Change, the camera list, and each stream's quality and mode; with a mouse, resting on a live button unrolls the same quick access (Change; the camera list):

- **Change** opens the picker again and swaps the new pick into the same LiveKit track (`replaceTrack`): no new stream for the API or the viewers. The sound follows: swapped, added as a new track, or removed.
- **A camera list** switches the camera being sent (`restartTrack` on the same track).
- **Stop:** the lit button, or the browser's own "Stop sharing" bar, ends the stream.

**Cameras** are asked for only on that click, or while the settings' Camera tab is open (the browser asks for permission the first time, like any app; refused or missing, the room and the Camera tab say so, and how to allow it) (a preview only the sharer sees, sent as is if the camera button is pressed then, kept if the camera is turned off with the tab open, and stopped when the tab closes), never with the microphone, and go up to 720p: enough for a face, and it spares the upload of someone sending a screen too. They're sent like a screen, as the one quality offered (720p): no lighter copy.

## The voice

A sharer can talk to the room, alongside their screen or camera, never alone:

- **Asked for only when they turn it on** (the mic button on their stream, or at the right of someone else's while they're live), off by default, never with the camera. The browser asks the first time; refused or missing, the voice stays off and a toast says why and how to allow it. Stopping both streams turns it off. A voice takes none of the 6 places: it isn't a stream for the API.
- **Captured as a voice**, unlike a screen's sound: the browser's echo cancellation, noise suppression and automatic volume on by default, voice isolation off (where the browser has it), all set in the settings' Voice tab with the mic picked, applied live (`restartTrack` on the same track).
- **Through a noise gate** (`services/livekit-service/noise-gate.adapter.ts`, its maths in `services/media-devices-service/utils/audio-level.util.ts`): sound under the sharer's sensitivity line isn't sent. A small Web Audio step set on the track as LiveKit's audio processor: an analyser read every 10 ms against the line opens a gain at once when the level crosses it, holds it 250 ms after the level drops (counted in the time that went by, not in reads, from the first read that hears the silence: on a busy computer a late read neither lengthens the hold nor takes the voice before it for silence), then fades it in 100 ms, so words aren't chopped. The line moves live, without restarting the mic. Where the browser can't run it, the voice goes ungated. It costs a little CPU on the sharer's computer while the voice is on; nothing for viewers.
- **The level** in the Voice tab reads the mic itself, before the gate, on the gate's own scale, so the line means the same in both; it's measured only while the tab is open and the voice is on (the mic is asked for only then). **Test** plays the voice as it's sent, back to the sharer, for 5 s.
- **Who's speaking** is measured in my browser, from what I hear (`speaking.service.ts`, `voice-activity.adapter.ts`): each voice I download gets a small analyser in one shared audio context, read about 30 times a second through the noise gate's own maths (`gateStep`: on at once over a line just above silence, `ACTIVITY_LINE`; off 250 ms after it drops, by the time that went by, however late a read comes). LiveKit's `ActiveSpeakersChanged` isn't read. The context starts with the room's sound, on the first click (`unlockAudio`). A voice I muted or don't download shows nothing; one muted by its sharer shows as off.
- **My own speaking** is my noise gate being open (my voice being sent): the gate says when it opens and closes (`onOpen`), which becomes `voiceSpeaking`; where the gate can't run, my raw mic is measured the same way as the others' voices.
- **When the browser holds the sound back:** a page plays no sound before the person's first click or key. When it refuses a sound the room tried to play, LiveKit says so (`canPlaybackAudio` false, `AudioPlaybackStatusChanged`); the room carries it as `soundHeld`, and the stage's bar shows "Click to unmute" in the sounds' place. The room page starts the sound on any click or key (`useSoundUnlock` → `unlockAudio` → `startAudio`), which LiveKit reports as allowed again.

## Quality and modes

The sharer picks a quality and a mode in the settings, before sharing or while sharing. **Which qualities exist, and their bitrates, come from two settings** the app's server hands over in `/config.json` (`XOVE_SCREEN_QUALITIES`, `XOVE_CAMERA_QUALITIES`, each `name:Mbit/s`, best first; the API reads the same). Without them:

| Quality                  | Size        | Frame rate | Up to      | Offered for         |
| ------------------------ | ----------- | ---------- | ---------- | ------------------- |
| 1080p (a screen's start) | 1920 × 1080 | 30 fps     | 12 Mbit/s  | screens             |
| 720p                     | 1280 × 720  | 30 fps     | 3.5 Mbit/s | screens             |
| 720p                     | 1280 × 720  | 30 fps     | 4 Mbit/s   | cameras, the only one |

The app also knows 480p (854 × 480), offered only if a setting lists it. A saved quality that isn't offered becomes the nearest one. A choice with one option isn't shown: today the camera has no Quality.

- **One copy per quality.** A screen is sent in VP9 (VP8 where the browser can't) as separate copies, one per offered quality (`simulcast` with `scalabilityMode: "L1T1"`: no temporal layers, because with three the smaller copy was sent at a few frames a second; so the server can't thin a copy's frame rate, only switch copies. A camera, a single copy, keeps `L1T3`); with a single quality, copies are off, or LiveKit would add its own. The chosen quality is a **cap**: the copies above it aren't sent. So a change of quality is live: same stream, no reload.
- **No tight limits.** The ceilings are well above what a screen usually needs, so only the sharer's and each viewer's computer and connection limit the picture; the browser and LiveKit lower the bitrate themselves when a connection can't keep up. The sharer uploads every copy up to the cap (about 15.5 Mbit/s for a screen at 1080p on a great connection); each viewer downloads one.
- **Two modes:**
  - **Smooth** (games, videos; the default): the track is marked as motion (`contentHint`), and when the connection is tight the picture gets softer while the frame rate holds (`maintain-framerate`).
  - **Sharp** (text, code): marked as detail; the picture keeps its detail and the frame rate drops (`maintain-resolution`).
- **Changing them** while sharing: the sharer's browser applies the new cap and mode right away and tells the API (`POST /api/streams/{kind}/settings`). Every viewer gets the new settings at once, as the stream's event, and follows them: Auto asks for no more than the cap. Since no viewer asks for the layers above the cap, LiveKit stops sending them (dynacast), and the sharer's upload really drops.
- **Browsers:** Firefox (no VP9) and Safari send a single layer, so viewers get only the sharer's quality, with nothing lower to step down to. In Safari, Sharp behaves like Smooth.

## A screen at 60 fps

The sharer picks 30 (the start) or 60 fps in the settings. The choice stays in the browser: the API isn't told. At 30, everything is as above.

At 60 with the quality at 1080p, where the browser says the graphics card can encode it (`mediaCapabilities`; Chrome or Edge, typically on Windows), the card sends the screen (`card-codec.adapter.ts`, `screen-send.service.ts`):

- **Two tracks, not copies:** `screen` (1080p) and `screen-low` (720p), H.264 profile `42001f` only, at the 1080p and 720p bitrates, keeping the size when the connection is tight. The card takes one copy per track. LiveKit has no option for the profile, so the browser's two codec-preference methods are replaced while these tracks are published, then put back.
- **Keeping up:** each second the frames captured and sent are compared. Under 75% for 5 seconds, with more than 35 captured and somebody watching, the sharer is told and goes back to 30 fps.
- **Viewers** get `screen-low` in previews and `screen` on the big player. A big picture frozen for more than 1 s within 6 s moves to `screen-low` and tries again 30 s later. Each viewer unsubscribes from the track it doesn't show, so only one is downloaded.

Without a card (or at 720p quality), 60 fps is sent as VP9, which may drop the picture to 720p.

Changing how a screen is sent while live publishes the new tracks first, registers the new one with the API, then removes the old ones, so the stream never ends.

## What a viewer downloads

- **The size it shows.** The room connects with `adaptiveStream`: each video is downloaded at the size it's shown, counted in the screen's real pixels (`pixelDensity: "screen"`), so previews and the small view come in small and a scaled screen (Windows at 150%, many Macs) isn't sent a smaller copy stretched. With `dynacast`, layers nobody watches aren't sent at all.
- **Always Auto.** There's no quality to pick while watching: each video comes at the size it's shown, steps down by itself when the connection can't keep up, and never asks for more than the sharer sends.
- **Sound.** Each person's screen sound and voice have one on/off and one volume, kept for the visit and following them wherever they are (`features/room/hooks/use-hearing.hook.ts`, its rules in `features/room/utils/hearing.util.ts`): until I touch it, a person is heard while on the stage and off while small; once I do, my choice holds, small or big, so any number of previews can be heard at once, each at its own volume; a sound's button shows a volume of 0 as off, like a muted one. **A preview's sounds are downloaded only while I hear them**; the person on the stage's stay downloaded while muted, so unmuting is instant: that's why who's heard talking (a face's green ring) reads my mute as well as their speaking (`features/room/utils/heard-talking.util.ts`). What I hear is kept once by the room's session, for the stage and the people drawer. Someone sharing sees their own streams like everyone else, without their sound. There's no slider on iPhones and iPads, which ignore a page's volume: each sound is on and off.
- **Remembered.** Each browser keeps its choices in `localStorage`: `xove.share.*` (quality, frame rate, mode), `xove.camera.*` (quality, mode, device), `xove.mic.*` (the mic picked; its processing and line), `xove.watch.*` and `xove.voice.*` (the volume a screen's sound and a voice start at) and `xove.ambilight.*` (on, brightness).

To see what really happens, open `chrome://webrtc-internals` in the sharer's or a viewer's browser: the codec, frame rate, size, bitrate, and why the quality drops ("cpu": the sharer's computer can't keep up; "bandwidth": the connection can't).

## The ambilight

The picture's own edges glow around the stage, like a TV's ambient light. It's drawn by the browser's graphics pipeline and never reads a pixel, so a 4K monitor costs the same as a small window, and a stream the page isn't allowed to read is lit too.

**The canvas** (`features/room/components/stage/stage-light/`, its maths in its `utils/`) is small and stretched by the page:

- **A grid of square cells** follows the stage's shape (`gridFor`, in `features/room/utils/light-grid.util.ts`): 64 × 36 at 16:9, 36 × 64 for a portrait picture, at most 96 along the longer side. Round it, the glow reaches 16 cells, then a 3-cell margin, at 2 px a cell (`glowLayout`).
- **Each update** draws the picture in nine pieces (`edgeDraws`): the whole picture under the stage, its edge strips stretched outward, and its corner patches stretched into the corners. It draws them over the last update at partial opacity, which eases the light with a 120 ms time constant (`easeFor`). Then it blurs the result once and cuts it with a fade mask made once per grid (`fadeMask`): the light falls to exactly zero before the margin, with a fixed grain so it doesn't show bands.

**When it updates** (`startFrameLoop`, under `use-light-drawing`): with the screen's refresh (`requestAnimationFrame`, at most 60 times a second), only while the tab is visible, the video plays and the ambilight is on. With reduced motion it updates twice a second instead, a gentle step each time. With nobody live there's no ambilight, and nothing else lights the wall.

**What it costs:** one small canvas draw and one blur per frame while a video plays. The ambilight's switch and brightness are in my menu; `features/room/stores/room-session/hooks/use-ambilight.hook.ts` holds them and remembers each change.
