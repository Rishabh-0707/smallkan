# Smallkan

Smallkan is an offline-first DJ and live production workstation. Mix tracks on two decks, perform with pads and MIDI controllers, and build beats, clips, and scenes in Beat Lab.

**[Try the browser demo](https://rishabh-0707.github.io/smallkan/)** · **[Download the desktop preview](https://github.com/Rishabh-0707/smallkan/releases/tag/v0.1.0)**

## Install

| Platform | v0.1.0 installer |
|---|---|
| macOS Apple Silicon | [DMG](https://github.com/Rishabh-0707/smallkan/releases/download/v0.1.0/smallkan-0.1.0-mac-arm64.dmg) · Ad hoc signed and unnotarized |
| Windows x64 | [NSIS installer](https://github.com/Rishabh-0707/smallkan/releases/download/v0.1.0/smallkan-0.1.0-win-x64.exe) · Unsigned |
| Linux x64 | [AppImage](https://github.com/Rishabh-0707/smallkan/releases/download/v0.1.0/smallkan-0.1.0-linux-x86_64.AppImage) · Mark it executable before launching |

The browser demo runs from the current source build. The desktop preview adds native MIDI, a searchable local library, and optional Python track analysis.

## Make a first mix

1. Start Deck A with either the browser demo or the desktop app. Two original practice tracks are ready to use.
2. Start Deck B, press **Sync** on Deck B, then move the crossfader from A toward B. Use the EQ, loops, and hot cues to shape the transition.
3. Open **Beat Lab** to add a percussion pattern. Import your own WAV clips, slice them onto pads, or switch saved scenes during playback.
4. Use **DJ Academy** for guided practice, or **Record** to capture your master mix.

## Plan a blend with Copilot

New to DJing? Open **AI Copilot → DJ Coach → Start guided mix**. The coach walks you through the decks, matching the beat, and making a four-bar handoff. It reviews the tempo and beat gaps it measured, the fade length, the starting phrase, and your low-EQ moves. Use **Practice by ear** for fewer prompts and feedback after the blend. Rehearsal counts are saved on your device.

The practice path has three focused drills. **Beatmatching by ear** checks your manual tempo and cue work across four beats. **Phrase timing** checks when you opened the fader against a chosen downbeat. **EQ handoffs** checks that you made room with the incoming lows, swapped the bass between decks, and restored the incoming lows before the fade ended. Attempts, passes, and the latest feedback for each drill are saved on your device.

The **Final mix challenge** combines all three in one manual transition. Check your beatmatch, return the fader to Deck A, then choose a phrase marker and capture the starting EQ. Finish the fade on Deck B to earn up to three points and see feedback for each skill. Your latest score, personal best, and attempt count are saved on your device.

Open **Score history** to review your last 20 final mixes and see which skills passed in each one. DJ Coach recommends the drill you missed most often in those mixes. Ties favor the most recent miss. History and recommendations work offline and stay on your device.

After reviewing a drill, choose **Retake final mix** to put it into practice. The final review shows your previous score and which skill outcomes changed.

The **Mix review timeline** shows sampled beat drift during the fade, the target downbeat, fader entry, and the detected bass swap. It uses Deck A’s beatgrid and saves with the latest final review.

Pause the decks and stop the sequencer or metronome to replay the widest beat gap or a missed bass handoff. Replay uses a local recording of the first minute of the final fade. The audio stays in memory until you leave the review. The saved timeline remains available after reload.

Click anywhere in the timeline’s shaded recording range to replay that moment. Use the replay position slider to select a beat with the keyboard, then choose **Replay selection** or **Loop selection**. **Stop replay** ends playback.

Drag across the shaded area to mark a custom loop. Drag either handle or use the **Loop start** and **Loop end** sliders to adjust the boundaries while it plays.

Name your selected range and choose **Save loop** to keep its audio on this device. Open **DJ Coach → Loops** after restarting Smallkan to play it again, repeat it, or choose **Download WAV** to save a file on your computer. The browser demo keeps saved loops in the browser profile used to create them.

Choose **Export all** in **Loops** to download a single `.skloops` backup with names and WAV audio. Use **Import backup** on the other device or in the desktop app to merge it into your library. Existing loop IDs are skipped. A backup that would exceed 20 loops or 96 MiB is rejected as a whole.

In the live demo and current source build, open **AI Copilot** in Mix Studio. Choose **Hold the groove**, **Build momentum**, or **Give the room space**. Copilot suggests tracks from your library and lets you load one onto an idle deck or add it to the queue.

Open **Review blend** to compare the two loaded tracks, audition a phrase-aware transition, and schedule it at the reviewed cue. Copilot uses decoded audio and beatgrids to suggest entry timing, flag potential bass and vocal overlap, and offer cleaner cues or a temporary bass cut. Vocal warnings are estimates that can also flag centered instruments. Enable **Key lock** on the decks whose pitch you want to preserve.

## Local media and privacy

Imported audio and library data stay on your device. Browser imports live in browser storage, and desktop imports use a local library. Copilot and track analysis run locally. Review desktop M3U and PLS exports before sharing them because they can include local file paths. [Security and media rights](docs/SECURITY.md)

## Run from source

Use Node.js 22.13 or a newer supported even-numbered release and npm.

```sh
git clone https://github.com/Rishabh-0707/smallkan.git
cd smallkan
npm ci
npm exec -- install-electron --no
npm start
```

For browser development, run `npm run dev` and open the URL Vite prints. For a static deployment, run `npm run build` and serve `dist/` over HTTPS.

### Optional desktop analysis

Python 3.13, NumPy, and SciPy support local tempo and key estimation. Use an activated Python environment when launching Electron. Playback, mixing, and Beat Lab are available without Python.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r services/music-analysis/requirements.txt
npm start
```

On Windows, activate with `.venv\Scripts\Activate.ps1`. To select an interpreter explicitly, set `SMALLKAN_PYTHON`.

## Tech stack

| Area | Technologies |
|---|---|
| Interface and state | React, React DOM, TypeScript, CSS, Zustand, Lucide React |
| Desktop and storage | Electron, Chromium, Node.js, SQLite/FTS5, local filesystem |
| Browser and storage | Vite, IndexedDB, localStorage, TypeScript Web Workers |
| Audio and MIDI | Web Audio, AudioWorklet, SoundTouchJS, MediaRecorder, Web MIDI, `@julusian/midi`, Standard MIDI Files |
| Media and analysis | `music-metadata`, Web Audio decoding, SHA-256 content hashes, Python, NumPy, SciPy |
| Build, tests, and release | npm, TypeScript, ESLint, typescript-eslint, Prettier, Vitest, Playwright, pytest, electron-builder, GitHub Actions, GitHub Pages and GitHub Releases |

## Architecture

```mermaid
flowchart TB
    UI["React UI and Zustand"] -->|"Playback commands"| Audio["Shared Web Audio engine"]
    UI <-->|"Library and analysis"| Adapter["Platform adapter"]
    Adapter -->|"Track audio"| Audio

    subgraph Desktop["Electron desktop"]
        IPC["Preload and validated IPC"] --> Main["Node.js main process"]
        Main <--> SQL["SQLite and local media"]
        Main <--> Python["Optional Python analysis"]
    end

    subgraph Browser["Browser demo"]
        DB["IndexedDB"]
        Worker["Tempo analysis Web Worker"]
    end

    Adapter <--> IPC
    Adapter <--> DB
    Adapter <--> Worker
```

## Development and verification

```sh
npm run build
npm run lint
npm test
npm exec -- playwright install chromium
npm run test:ui
npm run test:desktop
npm run test:key-lock
npm run test:beat-lab
npm run test:reliability
npm run test:analysis
```

Activate the optional Python environment before running the desktop and analysis integration checks. [Development guide](docs/DEVELOPMENT_GUIDE.md) · [Verification and device checks](docs/VERIFICATION.md) · [CI workflows](.github/workflows)

[System design](docs/SYSTEM_DESIGN.md) · [Roadmap](docs/ROADMAP.md) · [Feature matrix](docs/FEATURE_MATRIX.md) · [Product requirements](docs/PRODUCT_REQUIREMENTS.md)

## License

Smallkan and its original practice assets are available under the [MIT license](LICENSE). Third-party components retain their own licenses. [Dependency notices](public/licenses)
