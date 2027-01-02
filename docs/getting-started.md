# Getting started

How to run the web app on your own machine. On Windows, do all of this inside WSL.

## Prerequisites

| Tool    | Version                                                        | Why                                                                                                                     |
| ------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Git     | any recent                                                     |                                                                                                                         |
| Node.js | 22 (via [nvm](https://github.com/nvm-sh/nvm))                  | The web app; Vite 8 needs Node 22                                                                                       |
| Docker  | Docker Desktop with WSL integration, or Docker Engine on Linux | To build and run the image, and to run the commit checks' vulnerability scan (Trivy) and SAST (Semgrep) here (optional) |

## Clone

```bash
git clone https://github.com/Hbrauveres/xove-web.git
cd xove-web
```

## Run the web app

```bash
cd app
npm install
npm run dev          # http://localhost:5173
```

Vite forwards every `/api` request to `http://localhost:8080`, so the web app talks to a local API without any CORS setup. It keeps the browser's address, so the API's redirects, Google's sign-in callback included, come back to `http://localhost:5173`. Without the API running, you'll see the landing page, and Sign in's Google window fails. The fonts come from Google Fonts (`index.html`); the harness serves its own from `@fontsource` packages, so the tests never wait on the internet.

Storybook, every component alone in each of its states: `npm run storybook` (http://localhost:6006); its stories' checks run in a real browser, so the first time, `npx playwright install chromium` ([Testing](testing.md#storybook)).

The tests, the style check and running every test alone: [Testing](testing.md#running-them). The app on its fakes, every screen and state: `npm run harness` (http://localhost:5199); every feature case at 1920 × 1080, on the harness built first (`npm run harness:build`, then `npm run e2e`) ([Testing](testing.md#end-to-end-every-feature-at-1920--1080)). The code checks (`npm run guard` runs them all; `npm run format`, the size budget): [Architecture](architecture.md#the-checks).

## Run the API next to it

The API lives in [`xove-api`](https://github.com/Hbrauveres/xove-api). Its [Getting started](https://github.com/Hbrauveres/xove-api/blob/main/docs/getting-started.md) runs it on `http://localhost:8080` with a database (and, for video, a LiveKit server in development mode). Then open http://localhost:5173, Sign in with Google in its window, and you land in the room.

## Run the image in Docker

`app/compose.yaml` builds the image (the static build, served by Caddy) and checks it's healthy, as the commit checks do:

```bash
docker network create web          # once: the network the compose file joins
APP_ENV=dev docker compose -f app/compose.yaml up -d --build
docker compose -f app/compose.yaml ps
```

There's no reverse proxy and no API in front of it locally, so this only shows the image builds and serves its page. For day-to-day work, run the web app directly as above.

## Environment variables

| Name                                             | Used by                           | Meaning                                                                                                                                                                                                                                |
| ------------------------------------------------ | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `APP_ENV`                                        | Compose                           | The environment's name; anything locally. It goes into the container's name                                                                                                                                                            |
| `IMAGE_TAG`                                      | Compose                           | Which published image to run. Unset means "build it locally"                                                                                                                                                                           |
| `XOVE_STREAM_PLACES`                             | The container (and `npm run dev`) | How many streams can be live at once, 1 to 6; 6 when unset in Compose, the API's answer decides when unset in dev. Served to the app as `/config.json` ([Architecture](architecture.md#the-rooms-state))                               |
| `XOVE_SCREEN_QUALITIES`, `XOVE_CAMERA_QUALITIES` | The container (and `npm run dev`) | The qualities offered and their bitrates, `name:Mbit/s`, best first (names 1080p, 720p, 480p; a camera up to 720p); unset or wrong, `1080p:12,720p:3.5` and `720p:4`. Served as `/config.json` too                                     |
| `XOVE_DESKTOP_MIN_VERSION`                       | The container (and `npm run dev`) | The oldest version of the desktop app still allowed, three numbers such as `1.4.0`; unset, empty or not a version, every version is. Served as `desktopMinVersion` in `/config.json`, for the desktop app: the web app doesn't read it |

The web app holds no secret: everything else comes from the API at run time.

To try another number of places: `XOVE_STREAM_PLACES=4 npm run dev`, or the same in front of `docker compose`; `curl localhost:5173/config.json` shows what the app reads.

## Next

- Run the tests: [Testing](testing.md)
- Open a pull request: [Contributing](../CONTRIBUTING.md)
