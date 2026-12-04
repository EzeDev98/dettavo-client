<h1 align="center">Dettavo Client</h1>

<p align="center"><b>Edit a recording by editing its words. An installable app that runs entirely on your Mac.</b></p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black">
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
  <img alt="React Router 8" src="https://img.shields.io/badge/React%20Router-8-CA4245?logo=reactrouter&logoColor=white">
  <img alt="TanStack Query 5" src="https://img.shields.io/badge/TanStack%20Query-5-FF4154?logo=reactquery&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black">
  <img alt="PWA" src="https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white">
  <img alt="Node 22" src="https://img.shields.io/badge/Node-22-339933?logo=nodedotjs&logoColor=white">
</p>

## Table of Contents

- [Project Overview](#project-overview)
- [The Problem](#the-problem)
- [The Solution](#the-solution)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Client Architecture](#client-architecture)
- [Folder Structure](#folder-structure)
- [Core Flow](#core-flow)
- [Security](#security)
- [Routes](#routes)
- [Scripts](#scripts)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Configuration](#configuration)
- [Running Locally](#running-locally)
- [Testing](#testing)
- [Deployment](#deployment)
- [Author](#author)

## Project Overview

Dettavo is a transcript-based audio and video editor. You add the clips of a recording, put them in order on a timeline, and delete words or pauses from the transcript; Dettavo cuts the audio and video to match and exports the result.

This repository is the client: a React progressive web app served on `http://localhost:2061` and installed from Chrome. It needs [dettavo-server](https://github.com/EzeDev98/dettavo-server), the local service on `http://localhost:2060` that transcribes, stores and exports. The two are linked only by configuration.

## The Problem

- Finding filler words and long pauses by scrubbing a waveform is slow.
- Web editors that work from a transcript send the recording to a remote server.
- A browser tab is easy to close, and unsaved edits are easy to lose.
- Long uploads, transcriptions and exports give little feedback while they run.

## The Solution

- The transcript is the editing surface: select words or pauses and press Delete.
- Every request goes to a service on the same Mac; nothing is sent anywhere else.
- The app installs as its own window, saves edits by itself and keeps an undo history.
- Uploads and jobs report live progress, and the app recovers on its own when the service comes back.

## Features

- Installable PWA with onboarding, an install screen and a manual fallback when Chrome offers no install prompt.
- First-run checks: a Service down screen while the local service is not running, and a Setup screen while a tool is missing.
- Home with a grid of projects, rename in place, delete, and files dropped anywhere to start a project.
- Uploads with progress and "Try again" after a lost connection.
- Clips tray with live states: uploading, preparing, transcribing, waiting, failed and ready.
- Transcript of words and pauses, virtualised by paragraph, with selection, removal and a Cuts tab.
- Timeline with waveform, filmstrip, zoom, splits and delete left or right of the playhead.
- Silence finder that cuts every silence over a chosen length down to a chosen length.
- Playback that can skip the cuts, so you hear the edited result before exporting.
- Autosave with a revision check, undo and redo.
- Export dialog for MP4, MP3 or WAV, with progress, cancel, download and Show in Finder.
- Update prompt when a newer build is being served.
- Dark theme built on design tokens, one self-hosted font, and reduced motion honoured.

## Technology Stack

| Layer | Technology |
|---|---|
| Language | JavaScript (ES modules, JSX) |
| UI | React 19 |
| Build | Vite 8 |
| Routing | React Router 8 |
| Server state | TanStack Query 5 |
| Long lists | TanStack Virtual 3 |
| Icons | lucide-react |
| Styling | Plain CSS with design tokens |
| Linting | ESLint 9, Stylelint 17 |
| Offline shell | Hand-written service worker, stamped at build time |
| Runtime | Node 22 for the tooling; Chrome on macOS for the app |

## System Architecture

```mermaid
flowchart LR
    subgraph Mac["Your Mac"]
        subgraph Browser["Chrome, installed app window"]
            App["dettavo-client<br/>React PWA"]
            Worker["Service worker<br/>app shell cache"]
        end
        Preview["Vite preview<br/>localhost:2061"]
        Server["dettavo-server<br/>localhost:2060/api/v1"]
        Tools["FFmpeg and whisper-cli"]
        Workspace[("Workspace<br/>~/Dettavo")]
    end

    Preview -->|"app files"| App
    Worker <-->|"cached app files"| App
    App <-->|"JSON over HTTP"| Server
    App -->|"file uploads"| Server
    Server -->|"server-sent events"| App
    Server -->|"proxy video, levels, filmstrip"| App
    Server --> Tools
    Server <-->|"projects and media"| Workspace
```

## Client Architecture

```mermaid
flowchart TB
    Main["main.jsx"] --> AppRoot["app<br/>startup gate, router, update prompt"]

    subgraph Features["features"]
        Install["install<br/>onboarding, install"]
        Setup["setup<br/>service down, tools"]
        Projects["projects<br/>home, add files"]
        Editor["editor<br/>transcript, timeline, export"]
        JobsFeature["jobs<br/>project events"]
    end

    subgraph Core["core"]
        Http["http<br/>client, endpoints, event stream"]
        Data["data<br/>query client, query keys"]
        EditCore["edit<br/>tokens, edit plan, silences, time map"]
        Player["player<br/>playback engine"]
        Upload["upload<br/>upload manager"]
        Pwa["pwa<br/>install, service worker, updates"]
        Config["config<br/>env"]
    end

    Shared["shared<br/>components, hooks, utils"]
    Styles["styles<br/>tokens, reset, fonts, base"]

    AppRoot --> Features
    AppRoot --> Pwa
    Editor --> EditCore
    Editor --> Player
    Editor --> JobsFeature
    Projects --> Upload
    Features --> Http
    Features --> Data
    Features --> Shared
    Http --> Config
    Upload --> Http
    Shared --> Styles
```

## Folder Structure

```
dettavo-client/
├── assets/
│   └── icon-source.png           # The logo the app icons are made from
├── public/
│   ├── fonts/                    # Red Hat Text, self-hosted
│   ├── icons/                    # App icons, generated by npm run icons
│   ├── manifest.json             # Web app manifest
│   ├── offline.html              # Shown when the app cannot be reached
│   └── sw.js                     # Service worker, stamped at build time
├── scripts/
│   └── generate-icons.js         # Scales the logo into the app icons
├── src/
│   ├── main.jsx                  # Entry point
│   ├── app/                      # App shell, router, startup, update prompt, dev pages
│   ├── core/
│   │   ├── config/               # Environment values
│   │   ├── data/                 # Query client and query keys
│   │   ├── edit/                 # Tokens, edit plan, silences, time mapping
│   │   ├── http/                 # HTTP client, endpoints, event streams
│   │   ├── motion/               # Animation helper
│   │   ├── player/               # Playback engine
│   │   ├── pwa/                  # Install state, service worker, updates
│   │   └── upload/               # Upload queue
│   ├── features/
│   │   ├── editor/               # Editor screen, transcript, timeline, export
│   │   ├── install/              # Onboarding and install screens
│   │   ├── jobs/                 # Live job events of a project
│   │   ├── projects/             # Home and project cards
│   │   └── setup/                # Service down and Setup screens
│   ├── shared/
│   │   ├── components/           # Layout, feedback and UI components
│   │   ├── hooks/                # File drop, overlay behaviour, presence
│   │   └── utils/                # Class names, token readers, formatting
│   └── styles/                   # Tokens, reset, fonts, base
├── vite-plugins/                 # Content-Security-Policy and service worker plugins
├── index.html
├── vite.config.js
├── eslint.config.js
└── stylelint.config.js
```

## Core Flow

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant A as App
    participant S as dettavo-server

    U->>A: Drop a file on Home
    A->>S: POST /projects
    A->>S: POST /projects/{id}/clips
    A->>S: PUT /clips/{clipId}/source, raw file
    A-->>U: Upload progress on the clip tile
    A->>S: GET /projects/{id}/events
    S-->>A: Job events: preparing, transcribing
    A->>S: GET /projects/{id}
    S-->>A: Project with the transcript, ETag revision
    U->>A: Drag the clip onto the timeline
    U->>A: Select words, press Delete
    Note over A: The edit plan is rebuilt in the browser
    A->>S: PUT /projects/{id}/edits, If-Match revision
    S-->>A: New revision
    U->>A: Play with Skip cuts
    Note over A: Playback jumps over each cut
    U->>A: Export
    A->>S: POST /projects/{id}/export
    S-->>A: Job events with progress
    A->>S: GET /projects/{id}/exports
    A-->>U: Download or Show in Finder
```

## Security

- **Local only.** The app talks only to the address in `VITE_API_BASE_URL`. There are no accounts and no cookies; requests carry no credentials.
- **Content-Security-Policy.** A build adds a policy to `index.html`: `default-src 'self'`, with images, media and connections also allowed from the server's origin, and styles and fonts from the app's own origin only.
- **One place for addresses.** The base URL is read only in `src/core/config/env.js`, which refuses to start without an absolute URL. Every server path is defined in `src/core/http/endpoints.js`, with ids encoded.
- **Install guard.** Every route except Onboarding and Install needs the installed app; a browser tab is sent to Install.
- **Service worker scope.** It handles only same-origin GET requests and caches only the app's own files. Requests to the server and anything that changes data pass straight through.
- **Saving safely.** Edits are saved with `If-Match`; if another window saved first, the app reloads the project instead of overwriting it.
- **Request retries.** Only server errors are retried, at most twice. Client errors are never retried.

## Routes

| Path | Screen | Notes |
|---|---|---|
| `/` | Onboarding | Works in a browser tab; the manifest's start URL |
| `/install` | Install | Works in a browser tab |
| `/setup` | Setup | Installed app; shown while a tool is missing |
| `/projects` | Home | Installed app |
| `/projects/:projectId` | Editor | Installed app |
| `/gallery` | Component gallery | Development only |
| `/dev/events/:projectId` | Project events | Development only |

Any other path goes to `/`.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Starts the dev server on `http://localhost:2061` |
| `npm run build` | Builds `dist/`, with the service worker, `version.json` and the Content-Security-Policy |
| `npm run preview` | Serves `dist/` on `http://localhost:2061`, the address the installed app opens |
| `npm run icons` | Regenerates `public/icons/` from `assets/icon-source.png` |
| `npm run lint` | Runs ESLint, then Stylelint |
| `npm run lint:js` | Runs ESLint |
| `npm run lint:css` | Runs Stylelint on `src/**/*.css` |

## Keyboard Shortcuts

| Keys | Action |
|---|---|
| Space | Play or pause |
| Delete or Backspace | Remove or restore the selection, or delete the selected piece |
| Left and Right | Step one frame; with Shift, one second |
| Cmd+B | Split at the playhead |
| Q | Delete from the playhead back to the split before it |
| W | Delete from the playhead on to the split after it |
| Cmd+Z | Undo |
| Cmd+Shift+Z or Cmd+Y | Redo |
| Escape | Clear the selection |

## Configuration

Copy `.env.example` to `.env`. Vite reads it at start, so restart after a change.

| Variable | Purpose | Example |
|---|---|---|
| `VITE_API_BASE_URL` | The server's address with its base path and no trailing slash. Required. | `http://localhost:2060/api/v1` |
| `VITE_SKIP_INSTALL_GUARD` | Development only. `true` lets `npm run dev` run the whole app in a browser tab without installing it. A build ignores it. | `false` |

The dev and preview port, `2061`, is set in `vite.config.js`. If you change it, change `ALLOWED_ORIGINS` on the server to match.

## Running Locally

Requirements: Node 22, Chrome on macOS, and [dettavo-server](https://github.com/EzeDev98/dettavo-server) running on the same Mac.

```bash
git clone https://github.com/EzeDev98/dettavo-client.git
cd dettavo-client
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:2061`. To use the whole app in a tab while developing, set `VITE_SKIP_INSTALL_GUARD=true` in `.env`. In development no service worker is registered.

## Testing

There are no automated tests in this repository. Code quality is checked with the linters:

```bash
npm run lint
```

## Deployment

Dettavo runs on your own Mac, so deploying it means building the app, serving it locally and installing it from Chrome:

```bash
npm run build
npm run preview
```

1. Open `http://localhost:2061` in Chrome, press Get started, then Install Dettavo.
2. If Chrome shows no install dialog, the screen lists the steps to install from Chrome's menu.
3. Open Dettavo from the Dock or Launchpad. Keep `npm run preview` running while you use it.

To update, rebuild and restart the preview. The open app checks for a newer build every 3 minutes and when it comes back to the front, then offers the update. Projects and edits live on the server, so nothing is lost.

## Author

**Eze Moses John** · [github.com/EzeDev98](https://github.com/EzeDev98)
