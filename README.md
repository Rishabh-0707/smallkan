# smallkan

**Learn. Mix. Create. Perform.**

Smallkan is an offline-first DJ and live production workstation. Mix on two decks, build multitrack arrangements in Beat Lab, and launch your own WAV chops, loops and scenes from a MIDI controller. Two original practice tracks are loaded on first launch.

[Try the live browser demo](https://rishabh-0707.github.io/smallkan/)

## Download Smallkan

The [v0.1.0 public preview](https://github.com/Rishabh-0707/smallkan/releases/tag/v0.1.0) runs locally. Pick the installer for your system.

- [macOS Apple Silicon DMG](https://github.com/Rishabh-0707/smallkan/releases/download/v0.1.0/smallkan-0.1.0-mac-arm64.dmg). Ad hoc signed and unnotarized.
- [Windows x64 installer](https://github.com/Rishabh-0707/smallkan/releases/download/v0.1.0/smallkan-0.1.0-win-x64.exe). Unsigned.
- [Linux x64 AppImage](https://github.com/Rishabh-0707/smallkan/releases/download/v0.1.0/smallkan-0.1.0-linux-x86_64.AppImage). Mark the file executable before launching.

## Run from source

Use Node.js 22.13 or a newer supported even-numbered release, npm, and a desktop audio output. The first setup downloads npm packages and the Electron runtime.

```sh
git clone https://github.com/Rishabh-0707/smallkan.git
cd smallkan
npm ci
npm exec -- install-electron --no
npm run build
npm run desktop
```

On subsequent launches use `npm run desktop`. After changing source, `npm start` rebuilds and launches. Move or clone the project to a fully local directory when your Documents folder uses on-demand cloud storage. The packaged index requires the desktop protocol or an HTTP origin.

### Optional desktop analysis

Python 3.13, NumPy and SciPy were used for the tested BPM and key estimator. Activate the environment in the terminal that launches Electron. The original practice scores, manual import, deck playback and beat production also work when analysis is unavailable.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r services/music-analysis/requirements.txt
npm run desktop
```

On Windows, activate the environment with `.venv\Scripts\Activate.ps1` and set `$env:SMALLKAN_PYTHON = (Get-Command python).Source`. The main process accepts `SMALLKAN_PYTHON` as an explicit executable path.

## Browser preview

To run the preview locally, use this command from the repository root after `npm ci`.

```sh
npm run dev
```

Open the local URL printed by Vite to try the practice tracks, mixer and Beat Lab. The browser stores imports in IndexedDB and uses a tempo-only estimator. MIDI requires browser support and permission. Native MIDI, the SQLite library, and Python track analysis are available in the desktop app.

The [Browser demo workflow](.github/workflows/pages.yml) deploys the production build to GitHub Pages when app or build files change on `main`. For self-hosting, run `npm run build` and serve the generated `dist/` directory over HTTPS.

## Make a first mix

1. Press play on Deck A. Night Transit is an original 124 BPM arrangement. Move the crossfader fully left to hear it alone.
2. Play Deck B and press its Sync button to match Deck A. When both grids are known, Sync also aligns beat phase at that instant.
3. Move the crossfader toward B. The three EQ knobs per deck change low, middle and high frequencies. Drag knobs horizontally or focus one and use the arrow keys.
4. Select Beat Lab and strike the pads. Toggle steps or choose a preset, then press Play pattern. Switch back to Mix Studio while it plays.
5. Open DJ Academy for eleven exercises that advance through actual control use. The Copilot panel ranks available tracks using tempo and key. Transition plan previews a four-bar blend that can be approved or cancelled.
6. Use Record and Stop rec to export the live master mix, including drums, master level and effects.

Use Import tracks or drop a file on the library. Loading a track is separate from starting playback. A and B buttons or a drag from a library row assign the track to a deck. For authorized local imports, the desktop saves a private content-addressed copy. Edit metadata with the row menu. The source file stays intact. Score metadata, imported estimates and manual corrections carry separate provenance.

## Pick the next track and beat

Open **AI Copilot** in Mix Studio. **Mix from** defaults to the active deck, using the crossfader and channel levels when both decks play. Choose **Hold the groove**, **Build momentum**, or **Give the room space** to rank up to three library tracks. The shortlist uses the playing tempo, key fit, and recent starts. Each pick shows the estimated speed adjustment or marks the tempo or key as unknown.

Use **Load to Deck A/B** to prepare a paused deck, or **Add to queue** to append the pick to your existing queue. Copilot leaves stage loading unavailable while the destination is playing or automatic queue progression is armed.

While the reference deck plays, **Entry timing** checks the next eight bars for next-track and percussion cues. It uses detected phrase markers and sampled RMS from the decoded track to show the source timestamp, beats remaining, and why the spot stands out. Track cues favor structural changes. Beat cues favor quieter space for an overlay. Timing is advisory and needs a known beatgrid. A deck loop suspends the lookahead. The level comparison describes the source audio before mixer controls. Use the cue alongside your own listening.

Once you have two different tracks loaded, use **Review blend** in Copilot. It compares both tracks’ detected phrases and source levels to pair a mix-out bar with an incoming cue. Both tempo maps inform the four-bar blend. The incoming deck matches the reference deck through tempo changes. If the reference follows master tempo, the blend follows that clock.

**Preview blend** auditions the fade on system output at reduced level. Both preview and approved playback use each deck’s current key-lock setting. Enable key lock on each deck whose pitch you want to preserve. The preview bypasses mixer effects and the master recording. With the reference deck playing and the incoming deck paused, **Approve and schedule blend** starts the incoming deck at the reviewed cue when the reference reaches the planned bar. Use **Cancel blend** for manual control or **Refresh blend plan** if that point has passed. Review needs known downbeats and an overlap that stays within ±25% playback speed. Approval requires loops off.

**Blend clash check** compares the aligned decoded audio at the planned crossfade levels. It flags bars with simultaneous low-end energy or possible vocal overlap. Vocal warnings estimate changing, centered midrange and can pick up leads or other instruments, so verify them by ear. Use **Try cleaner cues** when Copilot finds a playable pair with fewer flagged bars. For a bass clash, you can audition a temporary cut to the incoming low EQ and include it in the live blend. The low EQ returns to its prior setting by the end of the fade.

**Beat suggestion** offers an editable percussion layer based on the reference track’s genre tag and your set direction. **Load beat** prepares it in Beat Lab while the sequencer is stopped. **Queue beat for next bar** switches to it during pattern playback. Both follow Beat Lab’s current master tempo and leave active arrangements, pad recording, and existing queued switches alone. The tempo direction is a pace guide. Use your own read of the room.

## Controls and persistence

| Control | Action |
|---|---|
| Z / X | Toggle deck A / B in mixing workspaces |
| Q / W | Pause and return deck A / B to its first cue or start |
| A / S | Sync deck A / B |
| 1 / 2 | Toggle four-beat loop on deck A / B |
| Left / Right | Move the crossfader |
| 1–4, QWER, ASDF, ZXCV | Sixteen instruments while Beat Lab is open |
| ? | Open shortcut editor |

Shortcuts ignore editable fields and held-key repeats. Basic mode shows transport, waveform, mixer and loops. Each deck's sliders icon reveals tempo, filter and four hot cues. Intermediate keeps these open. Advanced also links to channel effect controls. The mixer speaker button reveals channel volumes. Settings controls master volume, tempo and independent assistance mode.

The desktop saves imported audio and analysis, loaded track IDs, hot cues, favorites, master settings, mode, keyboard mappings, lesson progress and explicitly saved beat patterns. Reopening starts paused. Positions, FX tails, channel settings and active recordings are session-only.

## Tech stack

| Area | Technologies | How Smallkan uses them |
|---|---|---|
| Interface and state | React, React DOM, strict TypeScript, HTML, CSS, Zustand, Lucide React | The browser and desktop share the same workstation UI. Zustand coordinates views and session state, and Lucide provides the interface icons. |
| Desktop runtime | Electron, Chromium, Node.js, JavaScript (CommonJS), Electron IPC | The Node.js main process manages local files, the library and native MIDI. A sandboxed renderer uses a narrow preload bridge for desktop operations. |
| Audio and sequencing | Web Audio API, AudioWorklet, SoundTouchJS (`@soundtouchjs/worklet-base`), MediaRecorder | One audio graph runs the decks, mixer, effects, metering and Beat Lab clock. An AudioWorklet preserves pitch for key lock, and MediaRecorder captures the master mix. |
| MIDI | `@julusian/midi`, Web MIDI API, Standard MIDI Files | Electron opens native MIDI inputs through the Node.js binding. Supported browsers use Web MIDI. Beat Lab reads and writes standard MIDI files for DAW exchange. |
| Library and storage | SQLite via `node:sqlite`, FTS5, local filesystem, IndexedDB, localStorage | The desktop stores searchable metadata in SQLite and private copies of imported media on disk. The browser uses IndexedDB for its library. Both use localStorage for selected preferences. |
| Media import | `music-metadata`, Web Audio decoding, SHA-256 content hashes | Import reads embedded tags, decodes supported audio and detects duplicate files by content. |
| Track analysis | Python 3.13, NumPy, SciPy, TypeScript Web Worker | Electron can start a local Python process to estimate tempo, key and tempo changes. The browser estimates tempo in a Web Worker. Both run analysis separately from playback. |
| Copilot and transition planning | TypeScript, local rule-based scoring | Ranks tracks with available tempo and key data and proposes bounded transitions for the user to approve. |
| Build and code quality | npm, Vite, TypeScript compiler, ESLint, typescript-eslint, Prettier | Vite serves the local preview and builds the shared renderer. TypeScript checks types, ESLint checks code, and Prettier handles formatting. |
| Automated testing | Vitest, Playwright with Chromium and Electron, pytest | Covers JavaScript and TypeScript units, browser and desktop workflows, audio reliability, and Python DSP. |
| Packaging and deployment | electron-builder, GitHub Actions, GitHub Releases, GitHub Pages | electron-builder produces macOS DMGs, Windows NSIS installers and Linux AppImages. Actions runs CI and the playback soak, builds release artifacts and deploys the static browser demo. |

Spring Boot and cloud backends are roadmap proposals. [System design](docs/SYSTEM_DESIGN.md)

Dependency versions are recorded in [package.json](package.json), [package-lock.json](package-lock.json), and the [Python requirements](services/music-analysis/requirements.txt).

## Architecture

```mermaid
flowchart TB
    subgraph shared["Shared renderer"]
        ui["React UI and Zustand state"]
        engine["Web Audio engine and AudioWorklets"]
        output["Decks and Beat Lab → system audio"]
        library["Library and analysis adapter"]
        ui -->|"Typed playback commands"| engine
        engine --> output
        ui <-->|"Tracks and metadata"| library
        library -->|"Track audio"| engine
    end

    subgraph desktop["Electron desktop"]
        bridge["Sandboxed preload bridge"]
        main["Electron main process · Node.js"]
        sqlite["SQLite / FTS5 · track metadata"]
        files["Local audio files"]
        python["Optional Python process · NumPy and SciPy"]
        bridge <-->|"Validated IPC"| main
        main <--> sqlite
        main <--> files
        main <-->|"PCM excerpt and tempo/key estimates"| python
    end

    subgraph web["Browser demo on GitHub Pages"]
        idb["IndexedDB · metadata and imported audio"]
        worker["TypeScript Web Worker · tempo estimate"]
    end

    library <-->|"Desktop library requests"| bridge
    library <-->|"Browser reads and writes"| idb
    library <-->|"PCM excerpt and tempo estimate"| worker
```

GitHub Pages serves the browser build. The demo stores imports and analyzes tempo in the browser. Both versions play audio through the shared Web Audio engine, with track analysis running separately from playback.

## Repository

| Location | Contents |
|---|---|
| apps/desktop/main and preload | Electron lifecycle, isolated local protocol, guarded IPC, SQLite/FTS5, private media and Python process |
| apps/desktop/renderer | React workstation, Zustand session coordination, commands, controls and academy |
| packages/audio-engine | Two-deck Web Audio graph, scheduling, waveform peaks, effects, meters and recording |
| packages/beat-engine | Sixteen synthesized voices, ten presets and seeded editable patterns |
| packages/music-library | Track contracts, import pipeline, metadata, content hashes and storage adapters |
| packages/intelligence | Explainable ranking, harmonic relationships and bounded transition plans |
| services/music-analysis | Bounded NumPy/SciPy DSP estimator and pytest fixtures |
| public/practice and scripts/compose.py | Six original PCM arrangements, cover prints, scores and reproducible generator |
| tests | Vitest and Playwright checks for the browser and desktop flows |
| docs and AGENTS.md | Master brief, feature matrix, engineering decisions, security and roadmap |

## Verification

Run from the repository root. For the desktop integration test, activate the analysis environment first. Tests use a fresh temporary desktop profile and isolated browser context.

```sh
npm run build
npm run lint
npm test
python -m pytest -q services/music-analysis
npm exec -- playwright install chromium
npm run test:ui
npm run test:desktop
npm run test:reliability
npm run test:key-lock
npm run test:beat-lab
```

The integration flows exercise deck transport, mode changes, cue and loop controls, keyboard focus handling, saved patterns, sample scheduling, real audio import, duplicate detection, session recovery and lesson progression. They decode a master recording and check its PCM peak. The Python tests compare estimates with all six original scores and check missing-data behavior. Manual device and listening checks are described in docs/DEVELOPMENT_GUIDE.md.

## Continuous integration and desktop releases

GitHub Actions runs the production build, lint, Vitest, Python DSP tests, and Playwright browser and Electron checks on branch pushes and pull requests. The physical-output soak remains a separate device test.

Run **Desktop release** manually in GitHub Actions to build installer artifacts without creating a release. A pushed version tag matching `package.json` (for example, `v0.1.0`) reruns the checks, builds a DMG for Apple Silicon, an NSIS installer for Windows x64 and an AppImage for Linux x64, then attaches them to a draft GitHub release. To package for the current host locally, run `npm run package`. Output goes to `installers/`.

The v0.1.0 release workflow passed packaged startup and playback smoke tests on all three targets. The 35-minute playback test passed with 175 MIDI loop launches, 175 one-shots, 350 scene switches, 44 gapless handoffs, 86 crossfades and zero silent deck render blocks. It used simulated MIDI and Chromium’s silent audio sink. [Desktop release workflow](https://github.com/Rishabh-0707/smallkan/actions/runs/52812753934) · [Live-set test and diagnostics](https://github.com/Rishabh-0707/smallkan/actions/runs/52806302802)

## Scope and next milestone

Smallkan decodes whole tracks and supports editable tempo maps. Limit imports to 100 MiB and twenty minutes per track. Analysis uses excerpts and can miss later tempo or key changes. The copilot ranks local tracks using deterministic rules. Master recordings remain in memory until export.

Remaining work includes a full live-set rehearsal with a physical MIDI controller, signed installers, multiple sample banks, stem separation, independent headphone cue routing and four decks. See the roadmap for the wider scope.

- [Roadmap](docs/ROADMAP.md)
- [Master product requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Feature matrix](docs/FEATURE_MATRIX.md)
- [System design](docs/SYSTEM_DESIGN.md)
- [Audio engine](docs/AUDIO_ENGINE.md)
- [AI architecture](docs/AI_ARCHITECTURE.md)
- [Database design](docs/DATABASE_DESIGN.md)
- [Security and licensing](docs/SECURITY.md)
- [Roadmap](docs/ROADMAP.md)
- [Development and listening guide](docs/DEVELOPMENT_GUIDE.md)

## License

Project source, original practice arrangements and synthesized assets are available under the MIT license. Third-party dependencies retain their respective licenses.

## Beatgrid and analysis recovery

Open a track row menu to edit BPM, key and the first downbeat in source seconds. For a loaded track, seek to its first strong beat and choose Use deck playhead as downbeat, then save. Downbeats repeat every four beats. Changes persist for local and practice tracks and feed waveform markers, newly created loops and synchronization. Existing active loops retain their chosen region. The editor supports manual tempo changes with a continuous 4/4 beat count.

The same dialog shows analysis state and offers Retry analysis. Jobs run serially and persist pending/running/completed/failed states, attempt counts and bounded error details. On reopening, interrupted jobs become failed and can be retried. Missing Python or unsupported analysis leaves manual playback available. Retrying preserves manually corrected BPM, key and grid origin. Queued work, active analysis and retry waits can now be cancelled. Worker failures retry automatically after 1 and 2 seconds, for at most three attempts per explicit run. Decode and file-access failures stop immediately. Cancelled jobs remain cancelled after restart. Interrupted pending, active or waiting jobs reopen as failed for explicit recovery.

The reliability test executes sixty seek/rate/pause cycles, checks the audio clock and loop wrapping, verifies competing loads and invalid-decode preservation, and disposes sample, sequencer and context resources. Human listening and long-duration device testing remain required.

## Analysis cancellation and longer reliability checks

Open a local track's metadata dialog and choose Cancel analysis while its job is pending, running or waiting to retry. Desktop cancellation terminates only the managed analysis process associated with that request. The browser preview terminates its analysis worker. Cancellation during native decoding takes effect at the next boundary, before inference or results commit. Late results are discarded. Retrying preserves manual grid, BPM and key corrections.

Automatic retries apply to worker failures and timeouts. The serial queue stays bounded to one active analysis, including its retry waits. Attempt counts are cumulative across explicit runs. A completed silent or ambiguous analysis stays completed with unknown fields. Restart recovery requires an explicit Retry action.

The reliability command now defaults to a twenty-minute dual-deck and sequencer soak after the transport regressions. It checks clock continuity, loop bounds and measured output every 250 ms, changes the crossfader/EQ, triggers pads and verifies disposal. Configure 10–3600 seconds with an environment variable.

```sh
SMALLKAN_SOAK_SECONDS=600 npm run test:reliability
npm run test:key-lock
npm run test:beat-lab
```

The verified two-minute run produced nonzero output on 477 of 477 checks. These checks cover software signal and transport continuity. Hardware latency, audible artifacts and a full performance-length set still require device tests.

## Dynamic beatgrids and interruption diagnostics

In a track's metadata dialog, use Add tempo change to enter the source time in seconds and the BPM after that point. Points must be strictly ordered, after the first downbeat and before the end of the track. Up to 64 points are supported. The base BPM applies before the first change. Beat and bar phase remain continuous across changes, including changes between beats.

Saved maps feed waveform markers, the live deck BPM display, beat-counted loops and instantaneous sync. Imported tracks store maps in SQLite, and practice tracks store corrections in local settings. Existing tracks use their original constant grid. Re-analysis preserves manual corrections. Existing active loop bounds stay fixed until a new loop is selected.

Sync matches the local tempo and beat phase at the time of the action. Later source tempo changes continue naturally at the selected playback rate. Continuous master-tempo following and bounded change-point estimation are now available as described below. High-quality pitch-preserving time stretching remains planned. The sequencer keeps its master tempo until changed or synchronized again. Automatic four-bar blends require constant-tempo tracks.

Open Studio settings for Audio interruption diagnostics. The session counters report context interruptions during active transport, clock stalls, missed sequencer deadlines and the largest observed step lateness. A clock stall means that a running audio clock advanced less than half the elapsed wall time across an active observation of at least 250 ms. A delayed UI timer with normally advancing audio time leaves the stall counter unchanged. The recent-event list is bounded to 100 entries, and Reset diagnostics clears the observations.

These software observations identify potential interruption causes. Device-level underrun counters and perceptual dropout evaluation require native integration and listening tests. Intentional suspension and deliberately blocked JavaScript can produce diagnostic events.

The default reliability run is now twenty minutes. It uses tempo-change grids, exercises sync, induces a context pause and delayed scheduler to test diagnostics, then monitors dual decks and sequencer with output checks. Configure 10–3600 seconds with SMALLKAN_SOAK_SECONDS.

The verified five-minute run completed 300.1 seconds with 1191/1191 nonzero output checks, zero late sequencer steps and zero observed audio-clock stalls during the monitored interval.

## Automatic tempo changes and continuous master following

Desktop Python analysis now estimates tempo-change points within its first 90 seconds of decoded audio. It looks for six sustained, regular low-band onset intervals, accepting changes of at least 3 BPM or 3.5%. Estimates target 65–185 BPM and suppress near-half/double-time ambiguities. Silence, missing pulses, syncopation, fills, gradual ramps and quiet introductions can limit detection. Browser preview analysis remains tempo-only. Retry analysis on an older imported track to use the updated estimator. Manual corrections are preserved.

The metadata editor shows analysis coverage and estimated points. Review the map by listening before saving corrections or enabling following. The six original practice scores retain constant grids. Synthetic tests validate known 120→100→150 BPM transitions and reject changes on constant and interrupted pulse trains. Accuracy on a broader rights-cleared collection remains an evaluation milestone.

In a deck's expanded controls, Follow master continuously adjusts playback rate so its mapped beats run at master BPM. The initial enable/play action aligns beat phase. Tempo-change boundaries and loop wraps use scheduled AudioParam events, while the playhead integrates the same rate plan. Master-tempo changes update active following decks without seeking. Every segment must remain within ±25% playback rate, and an unsupported master change is rejected before application.

Manual tempo adjustment and Sync release following. An edited map outside the supported range releases following and shows a message. Following state is session-only. Rate changes also change pitch. This mode follows a shared master tempo. Automatic leader selection, live-onset phase tracking and pitch-preserving key lock remain planned.

Non-looping decks schedule the complete bounded tempo map on the audio clock. Looping decks use a 750 ms look-ahead refreshed on a 24 ms timer. Position integration and automation share the same rate plan. Settings diagnostics count when a long stall exhausts the loop scheduling horizon.

The reliability test now defaults to twenty minutes, checking source beat phase through tempo changes and loop wraps, periodically changing master BPM, measuring master output and checking cleanup. It also renders a known variable-tempo pulse train offline and checks the output against evenly spaced master beats.

The ten-minute continuous-following regression passed for 600.1 seconds with 2344/2344 nonzero output checks, no beat-phase failures and zero sequencer, clock-stall or follower-deadline events during the monitored run. Device listening remains pending.

## Pitch-preserving key lock

Expanded deck controls now include Key lock. Enable it to preserve source pitch while manual tempo or Follow master changes playback rate. A local AudioWorklet runs SoundTouch WSOLA processing before channel EQ and effects. New playback sources mirror their rate automation into the processor. Pause, seek and toggling rebuild the processor to clear buffered audio, and ended tracks allow a bounded tail. Key-lock flags are session-only.

This implementation uses fixed 80 ms sequence, 20 ms seek and 8 ms overlap windows. Reference stereo renders at 48 kHz and 0.8×/1.2× speed preserve 440/660 Hz within the test's 0.5% tolerance. Measured first audible output was about 101–107 ms after source start. The playhead tracks source time, and this processing latency is not compensated against unlocked decks or pads. Toggling, seeking and restarting can create a warm-up gap. Transient softness, stereo detail and real-world sound quality require listening tests.

Deck key lock reserves about 200 ms of processing time. Processor short-block counters in Settings measure buffer supply after that reserve. They report DSP buffer supply. Device underrun reporting requires native integration. A processor-error event releases key lock and restores direct playback at the current source position, with a visible explanation. Manual bypass remains available.

Run npm ci after updating to install the pinned @soundtouchjs/worklet-base 2.1.1 dependency. The project remains MIT-licensed, and the SoundTouchJS dependency components retain MPL-2.0. License text, copyright and exact source references ship in public/licenses and the built application.

## Complex-rhythm tempo estimation

Python estimator spectral-grid-py/3 retains the precise regular-pulse detector and adds an eight-second multi-lag periodicity pass for missing and syncopated pulses. Low-band timing remains dominant, with a small wide-band contribution from snares and hats. Stable window runs propose tempo changes, and a local beat-phase coherence split refines their positions.

New fixtures combine swung hats, missing kicks, snares and syncopated ghost notes. Tests require known change times within one second and tempos within 2 BPM. Constant complex rhythms must keep an empty change map. These are synthetic regression tolerances, and broader music accuracy remains unverified. Analysis still covers the first 90 seconds, bounds estimates to 65–185 BPM, suppresses octave ambiguities and preserves manual corrections. Review estimated maps before performing.

The reliability command now runs twenty minutes by default with both key locks and master following active. It checks measured output, source beat phase, loop boundaries, master changes, processor buffering and cleanup. Short-block supply is bounded in the test and its actual counts are reported.

Pitch-preservation renders also pass at the 0.75× and 1.25× rate endpoints. Processor supply counters describe the lifetime of the current worklet and restart when that processor is recreated.

The fifteen-minute key-lock/following run passed for 900.2 seconds with 3572/3572 nonzero output checks and zero sequencer, clock-stall or follower-deadline events. The processors reported 2 and 116 short blocks across 337500 processed blocks per deck after the warm-up baseline. These supply shortages remain recorded for listening evaluation. First audible output in the reference pitch renders was 98.7–106.7 ms, depending on rate.

## Multi-bar Beat Lab, swing and metronome

In Beat Lab’s **Performance pads**, choose **Build then drop** to queue a one-bar snare roll that starts on the next bar. It gets louder and faster, then triggers the Impact pad on the following downbeat. **Drop next bar** skips the roll. **Cancel drop** stops remaining queued hits. Both controls use the current Snare and Impact assignments, including imported WAVs, and layer over any playing decks or arrangements. Save a Pattern arrangement to add it to **Live scenes**. Tap its name to launch it on the next bar and see which scene is queued or playing.

**Live clips** lists imported WAVs and slices already assigned to pads. One-shots start at the next beat at their original speed. Loops start at the next bar and repeat across scene changes until you stop them. Pick 1, 2, or 4 bars to set the loop length. Enable **Key lock for new loops** to retain the source pitch as the loop follows master tempo and across scene switches. It supports loop speeds from 0.75× to 1.25×. Trim the sample or change its bar count if it needs a larger speed change. If a tempo edit would exceed that range while a locked loop is queued or playing, Smallkan keeps the current tempo. With Key lock off, tempo fitting shifts the loop’s pitch. Trim the source to the part you want to repeat. **Cancel** removes a queued clip and **Stop** fades an audible clip out briefly. To play from a controller, enable MIDI, choose the controller profile, and learn a note for **Launch clip on …**, **Stop clip on …**, or **Launch scene …**. Clip launch notes use the current Live clips launch mode and Key lock setting, even when the panel is closed. Learn a separate **Launch one-shot on …** note to play a chop at its original speed while the shared launch mode stays set to looping. Scene notes use the saved scene’s name and switch on the next bar. Profiles export these mappings alongside existing pads and mixer controls. Breakbeat, UK funky, Jersey club, and Amapiano are editable rhythm presets.

Pattern length selects 16, 32 or 64 sixteenth-note steps, giving one, two or four bars in 4/4. Bar buttons expose sixteen steps at a time and indicate the currently playing bar. Shortening the active loop preserves notes in later bars, so expanding it restores those edits. Presets and generated variations keep the selected length and swing setting.

Swing delay shifts alternate sixteenth notes later by 0–50% of one step. Straight beats and bar boundaries retain their original timing. A 33% delay approximates a two-to-one long/short subdivision. Swing, active length and all four bars are included in saved patterns. Legacy sixteen-step patterns load with straight timing and repeat their original notes into the extra bars.

Start metronome plays an original synthesized quarter-note click with a bar accent. It follows master BPM and runs independently of pattern transport. Stopping the pattern keeps the metronome active. When both transports stop, the shared scheduling timer is released. Metronome clicks feed the master bus and are included in recordings. Key-lock deck latency remains uncompensated against the click and pads.

The musical scheduler uses AudioContext time and reschedules future notes on tempo, length or swing edits. Already due step indices are retained to prevent duplicate hits during live edits. Newly enabled transport joins the next unscheduled clock step. Metering and recording remain connected to actual audio.

Rhythm scheduling uses a 200 ms look-ahead. Step, mute, solo and volume edits reschedule future notes. Sounding one-shots finish naturally.

## Playlists and set preparation

The library includes local playlists, a next-track queue and Recently played. Create a playlist with its name, add tracks using each row's playlist selector, and choose it from the Playlist menu. Move tracks with the up/down controls. Rename or delete a playlist using its toolbar. Deletion removes references and preserves media.

Use + Queue on any track, then open Queue to reorder or remove entries. Load next into Deck A/B replaces that deck and leaves it paused. Only a successful load consumes its exact queue entry. Missing media, unavailable tracks and interrupted loads retain the entry for recovery. Queue loading is serialized. Recently played keeps the latest explicit playback start for each of the last 100 distinct tracks, including deck and local timestamp. Loading alone adds no history. Resume counts as a new start.

Preparation persists in desktop SQLite or browser IndexedDB, with version-two upgrades preserving existing library media and metadata. Limits are 100 playlists, 2,000 references per playlist, 500 unique queued tracks and 1 MiB per preparation document. Names are limited to 80 characters. Revision checks retry conflicting writes against the latest data. Another open window refreshes its collection view on its next edit or reload. Manual queue loading remains available alongside the opt-in progression described below.

## Smart playlists and playlist files

Enter a playlist name and choose Create smart playlist. Edit its rules and press Save rules. Text searches title/artist/genre, and genre uses a case-insensitive substring. Source, favorites-only, minimum/maximum BPM, result order and maximum track count combine with AND. Empty text and BPM fields leave those filters open. A BPM bound excludes unknown or nonfinite tempos; estimates retain their original provenance. Rules use the stored base BPM, including on dynamic-tempo tracks. Results update from the current library and favorites, ordered before the 1–2,000 track limit. Manual add/remove/reorder controls apply to regular playlists. Smart results can still load into a deck or enter the queue.

Export playlist saves a version-one smallkan JSON document. Desktop uses a native save dialog and browser preview downloads the file. Import playlist accepts these files up to 1 MiB and creates a new playlist with a fresh ID, preserving existing playlists. A regular file preserves ordered content-hash/practice IDs, including unavailable references. Import the matching media separately to resolve missing local IDs. A smart file preserves its rules and reevaluates against this device's library and favorites. It does not freeze the exporting device's results. The file contains no audio, paths or remote media links. M3U/PLS exchange is described below; other playlist formats remain unsupported.

Rule data is additive to the version-two preparation document. Existing regular playlists remain readable. Both renderer and desktop validate rules and file structure. New dependencies and runtime services are unnecessary. The default `npm run test:reliability` now runs for twenty minutes. Override it with `SMALLKAN_SOAK_SECONDS` (10–3,600 seconds supported). Physical output listening remains a separate release check.

## Automatic queue progression

Open Queue and choose Deck A or Deck B under Automatic progression. Start that deck. On its natural ending, smallkan reads the saved queue, loads its head into the same deck, consumes that exact head and starts playback. One deck owns automatic progression at a time. It reopens Off and stops when the queue is empty or a load/save fails. The other deck and crossfader keep their current settings. Looping tracks continue looping. Decoding starts after the ending, so a loading gap is possible; this is sequential playback without automatic fades or track selection.

Manual loading disables progression for that deck. A manual transport/control action during an automatic load cancels its authority, so a late decode cannot replace or start over the manual choice. Turning progression Off also invalidates pending work. Failed loads retain the queue entry. If the saved queue head changes before consumption, playback stops for review with the newly loaded track paused. A track already successfully loaded may be consumed even when a later manual action prevents its automatic start.

## M3U and PLS exchange

Import playlist also accepts UTF-8 M3U/M3U8 and numbered PLS version-two files, bounded to 1 MiB and 2,000 entries. Relative paths, Windows paths and local file URLs are parsed as text. Unknown media locations open an import draft. Choose Resolve playlist audio and explicitly select every referenced audio file by its exact filename. Unique basenames are required when references point to different locations. Selected files pass through the normal private-copy/content-hash import; original media stays intact. Successful resolution preserves order and collapses duplicate track IDs. Cancelling or leaving the view discards the draft and keeps any audio already imported. Streaming URLs, network shares and HLS are unsupported and never fetched.

Choose M3U8 or PLS in Playlist export format before Export playlist. Desktop exports real local file URLs for available private library copies and bundled practice audio. These files reveal the local media locations when shared. Unavailable media retains its smallkan identity. Browser exports use smallkan identity references because browser storage has no filesystem media paths. Smallkan ID comments/fields allow both formats to round-trip here; browser identity references require smallkan to resolve them. Desktop external-player playback still requires a device listening check.

JSON preserves smart rules. M3U/PLS export a snapshot of the current smart results and import as regular playlists. Text drafts do not auto-open arbitrary locations, copy media into the playlist file or execute playlist expressions. Syntax follows the de facto [playlist format survey](https://gonze.com/playlists/playlist-format-survey.html); compatibility is limited to the implemented local-file subset.

The latest full twenty-minute attempt completed its timed interval but failed the clock-stall assertion. Queue/playlist feature checks passed. See docs/VERIFICATION.md for the retained observations and limits; clean long-session/device qualification remains open.

## Audio clock investigation and resume

Settings now retains up to 120 recent clock observations and shows the latest 20, including context state, playback demand and wall/audio deltas in milliseconds. Reset diagnostics clears these observations and counters. During active playback, three consecutive clock observations with no advance trigger one automatic recovery attempt at that clock position. Resume audio also lets you retry manually and checks for an advancing clock within a shared 1.5-second deadline. If the running clock stays frozen for 400 ms after resume resolves, it suspends and resumes the existing context once. It preserves loaded decks and diagnostic evidence. A successful check confirms clock movement. Physical output requires a separate listening check.

Playback startup now verifies clock advancement before starting a deck. A shared readiness check bounds both resume and clock observation to 1.5 seconds. Failed readiness leaves the deck paused; Pause does not wait for audio readiness. This addresses the resolved-resume/unticking-clock race, without asserting a root cause for every backend failure.

The readiness update passed short and functional checks, but a new idle-sleep-prevented long attempt still failed a direct clock-advance probe after the 17-minute checkpoint. Clean twenty-minute playback remains unresolved; see docs/VERIFICATION.md.

A subsequent full run completed cleanly: 1,200.1 audio-clock seconds, 4,761/4,761 nonzero probes, zero timing faults, and disposal verified under idle-sleep prevention. Full-duration runs now require the stricter qualification gate. Earlier intermittent failures were not reproduced or explained; see docs/evidence/playback-1200s.json and docs/VERIFICATION.md.

## Preloaded queue handoffs

In Queue, choose Preloaded gapless, 2-second crossfade or 4-second crossfade under Handoff, then select the active deck under Automatic progression. Start that deck after positioning it. Seeking or other manual commands cancels preloaded progression; rearm it after positioning. Sequential remains the default. All modes reopen off.

Preloaded modes cache one decoded queue head, take control of the crossfader and alternate between decks. The destination must be idle. Preloaded transitions support Follow master and key lock on decks playing without loops. Both modes carry to the incoming deck. The end time follows the outgoing tempo map. When both decks follow and have a known first beat, the incoming deck starts at the first matching phase on its own map, measured at the start of the audible transition. If following is on, the next track must have a BPM map within the ±25% playback-rate range. An incompatible entry stays in the queue. The incoming worklet primes before the audible transition and outgoing audio drains through the scheduled end. Fades use equal-power gain curves. Phase alignment can skip less than one beat at the start of the incoming track. Queued tracks start from zero when the first beat is unknown, the deck is using direct playback, or the cue would leave too little material for the fade. To match phrases, enable **Align phrases** in the Queue before arming a preloaded mode. With Follow master active and both first beats known, Smallkan estimates structural boundaries from sustained level or texture changes on the decoded audio’s 4/4 grid. It samples the first and last 48 bars of long tracks and uses nearby detected boundaries as anchors for a 16-beat phrase. When no suitable boundary is detected, it falls back to the first-beat phrase grid. Short tracks can fall back to beat alignment or the track start. The cue can skip up to one phrase of intro, and the scheduled end and fade stay in place. Detection runs locally during loading and queue preparation. Estimated boundaries appear in gold on the deck waveforms. Choose a timestamp under **Estimated phrases** to seek to it. It is an estimate of audible section changes. This option is off when the app opens.

The exact persisted head is consumed before scheduling. Failed scheduling attempts restore it at the front unless the same track was already requeued. Cancelling a successfully scheduled handoff leaves that entry consumed, since it has been loaded into the destination. Turning Off before its scheduled start cancels the incoming source; during overlap it leaves both sources under manual control and holds the current blend. Manual commands or loads cancel pending automation. Media/decode/persistence must complete at least 150 ms before the outgoing end; a missed deadline stops progression. Slow imports, silence in source media, effects tails and device interruptions can still produce audible gaps. Gapless describes the scheduled source boundary, not perceptual/device certification.

The handoff milestone completed a 30-minute regression with 7,102/7,102 nonzero output checks, zero clock stalls and verified cleanup, but failed strict clean qualification on four late rhythm steps. See docs/evidence/playback-handoffs-1800s.json and docs/VERIFICATION.md.

Live tempo and pattern edits now refill the rhythm look-ahead immediately after cancelling/replanning future notes. They no longer leave a near-boundary step waiting for the next 24 ms scheduler wake. Missed-step thresholds and the strict full-duration qualification gate are unchanged.

After the rhythm-refill fix, the full 30-minute run passed strict clean qualification: 1,800.2 audio-clock seconds, 7,031/7,031 nonzero output checks and zero late steps/clock stalls/follower misses. Handoff and crossfade fixtures and cleanup passed. Evidence and limitations are in docs/evidence/playback-rhythm-fixed-1800s.json and docs/VERIFICATION.md.

## Step velocity and probability

In Beat Lab, select an instrument and choose a step under Step properties. Velocity scales that step’s instrument level from 0–100%; probability controls whether an enabled note plays. A disabled step stays silent regardless of these values. Edits to inactive bars survive shortening/re-expanding the pattern. Save/Load persists both matrices and the chance seed. Existing patterns default to 100% for both values and keep their original sound. Performance pads retain their instrument volume. MIDI/pressure velocity input remains future work.

Chance uses a deterministic hash of the saved seed, instrument and absolute musical step, so the same pending step keeps its decision during live rescheduling. Later cycles can differ. New chance sequence advances the saved seed; it intentionally changes future decisions. Restart timing/epoch changes can change the absolute step sequence, so this is not a recorded performance replay. Zero probability is always silent and 100% always plays. Velocity is a gain multiplier, not a different sample timbre.

## Quantized pad recording and instrument delay

Start the Beat Lab pattern, then choose Record pads. Pad clicks and assigned pad keys overdub onto the nearest swung sixteenth of the active 16/32/64-step loop. Ties choose the next step; loop boundaries wrap. Live hits monitor immediately at instrument volume. Recording enables the cell and resets its velocity/probability to 100%; repeated taps in a cell overwrite it. Stop pad recording or Stop pattern disarms recording. Use Save to persist the edits; arming itself is transient and reopens off. This is note overdub. Choose Record with count-in for four quarter-note clicks before note capture begins. Pads still sound while counting in. The pattern keeps playing, and Cancel count-in returns to regular playback. Choose Erase to remove the nearest quantized note without sounding the pad. In Replace, the first recorded tap of each pad clears that instrument in the active loop and writes the new hit. Later taps add notes. Hidden bars and other instruments keep their notes. Undo recorded hit reverses up to 64 recording edits, including a Replace clear, and skips cells edited afterward. Undo remains available after stopping the pattern. Loading a saved pattern or choosing a preset clears undo history. Hardware input-latency compensation remains open.

Select an instrument and set its timing offset from −50 to +50 ms. It shifts sequenced hits around the swung grid while live pads and the metronome keep their timing. Near startup or a live edit, a hit whose early time has passed plays as soon as it can be scheduled. Values are saved per instrument and old patterns restore zero delay. Committed delayed hits survive unrelated live edits, while Stop pattern cancels all remaining rhythm hits. Recording suppresses a pending sequenced copy of the monitored hit for that occurrence; already audible audio cannot be undone.

To qualify repeated queue transitions, run `SMALLKAN_LIVE_SET=1 npm run test:reliability`. This mode defaults to 2,100 audio-clock seconds and repeatedly alternates direct decks with gapless handoffs and 2- and 4-second fades. It probes the deck mix independently of drums and metronome. The ordinary reliability mode covers key lock and continuous following separately.

Set `SMALLKAN_SILENT_SINK=1` with live-set mode to isolate Chromium’s audio graph from system output routing. This exercises the same timing and signal checks through Chromium’s silent sink. For device-route testing, run live-set mode with the system output. [Chromium Web Audio output documentation](https://developer.chrome.com/blog/audiocontext-setsinkid#render_audio_with_a_muted_audiocontext)

The [Playback soak workflow](.github/workflows/playback-soak.yml) runs every Monday at 04:23 UTC and can also be started manually. It runs for 35 audio-clock minutes using Chromium’s silent sink and uploads JSON diagnostics. Beat Lab plays throughout while the decks repeat gapless handoffs and 2- and 4-second crossfades. Simulated MIDI notes launch and stop a quantized, key-locked loop, trigger a vocal-style one-shot, and switch between two scenes. The test measures the loop’s rendered pitch and verifies it stays active through the scene change. Follow master and key lock stay enabled through handoffs and fades. The test uses changing tempo maps and checks original pitch across rate changes, beat and phrase positions at each boundary, separate rendered beat and detected phrase markers during fades, and continuous deck signal at render-block resolution. To reproduce it locally, run `SMALLKAN_LIVE_SET=1 SMALLKAN_LIVE_SET_KEY_LOCK=1 SMALLKAN_LIVE_SET_MIDI=1 SMALLKAN_SILENT_SINK=1 npm run test:reliability`.

For an audible test through the current system output, run `SMALLKAN_LIVE_SET=1 SMALLKAN_PHYSICAL_OUTPUT=1 npm run test:reliability`. This enables Chromium’s physical output at low gain and requires a running output timestamp. Keep the output route stable for this qualification. A Bluetooth headset can change profiles when its microphone becomes active. [Apple’s Bluetooth audio support note](https://support.apple.com/en-us/102217)

### MIDI pads

In Beat Lab or Mix Studio, choose **Enable MIDI pads** and allow MIDI access if prompted. Connected MIDI inputs can play the 16 pads by sending note numbers 36–51 on any channel. Play velocity scales the monitor gain and is saved on quantized hits in Overdub or Replace. Erase keeps its normal behavior. MIDI stays active across workspaces until you disable it or close the app. The Electron app opens native MIDI inputs while Beat Lab MIDI is enabled. The browser preview uses Web MIDI. On Linux, native input needs a working ALSA MIDI sequencer. The app listens to up to 16 connected inputs and checks for device changes once per second. To remap a pad, select it under **MIDI pad**, click **MIDI Learn**, and send a Note On. Use **MIDI controller** to edit a connected controller’s profile or the **Default** profile. Smallkan applies a saved profile automatically when that controller sends a note. Controllers without a profile use Default, which retains your previous MIDI Learn mappings. The learning hit is consumed without playing or recording a note. A learned binding takes priority over default mappings. Two pads cannot share an identical learned note and channel. **Restore default MIDI mapping** clears the selected pad’s custom binding. Hardware latency calibration remains future work. [Web MIDI support](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/requestMIDIAccess)

**Export MIDI profile** downloads the selected profile’s pad, deck and mixer assignments as version 2 JSON. **Import MIDI profile** replaces those assignments on the selected controller or Default profile. A version 1 pad-only file replaces only pad assignments. An import with invalid or conflicting bindings leaves the profile intact. The file can be transferred to another controller without carrying over the original device identity. Electron identifies controllers by the port name and its order among identically named ports. Browser profiles use the MIDI port ID. If a port identity changes, import its mapping into the controller’s new profile.

Choose **Deck A** or **Deck B** Play, Cue or Sync from **MIDI target** and use **MIDI Learn** with a button that sends a MIDI Note On. For **Crossfader**, move a controller that sends a standard 7-bit MIDI CC. Its full range maps from Deck A to Deck B. Learned controls are saved in the selected controller profile. Full profile files include deck and crossfader assignments.

MIDI Learn also supports **Volume**, **Low/Mid/High EQ**, **Hot Cue 1–4** and **Loop** for each deck. Volume and EQ learn absolute 7-bit CC. EQ uses CC 64 for 0 dB and reaches −24 dB and +12 dB at the ends. Hot cues learn Note On and use the deck’s set-or-jump behavior. Loop learns Note On and toggles the deck’s selected loop length. These assignments stay in the selected controller profile.

Enable **MIDI pickup** in the MIDI controls to prevent sudden jumps in deck volume, EQ, and crossfader position. Move the mapped fader or knob until it reaches or crosses the current software value, then it controls the mix. Changes made on screen or by another controller require pickup again. The setting is off by default and saves in the local app or browser profile.

### MIDI input latency calibration

Start the Beat Lab metronome, enable MIDI, and select a connected controller. Click **Calibrate MIDI latency**, then tap the controller once per click until eight taps register. Smallkan saves the median offset for that controller, bounded to ±150 ms. A positive offset moves recorded hits earlier before quantization. A negative offset moves them later. The estimate includes the audio output and your tapping timing. Live monitoring, keyboard pads, transport and mixer controls keep their timing. Use **Reset MIDI offset** to return to 0 ms. Importing and exporting mappings keeps calibration local to the controller.

Beat Lab records MIDI aftertouch in Overdub and Replace. Strike and hold a pad, then press harder to raise its saved step velocity. Polyphonic pressure applies to the matching held note. Channel pressure applies to held pads on that controller and channel. Recording stores the stronger of the strike velocity and peak pressure, and Undo reverses the hit and pressure together. The live sample plays at strike velocity. [MIDI 1.0 message reference](https://midi.org/summary-of-midi-1-0-messages)

## Named Beat Lab patterns

Under **Pattern controls**, stop the sequencer and choose **Import MIDI drum pattern** to load a type 0 or type 1 file with beat-based 4/4 timing. Smallkan reads mapped channel 10 hits from the first four bars, snaps them to sixteenth notes, and retains the strongest velocity when hits share a cell. The session master BPM stays in place. **Export current pattern as MIDI** writes one pass at the current master BPM, including swing, instrument timing, and the audible outcomes of mute, solo, and probability. The 16 pads map to General MIDI percussion sounds, so pad timbres can differ in a DAW. [Standard MIDI File structure](https://museinfo.sapp.org/doc/formats/midifile/)

Under **Pattern arrangement**, stop the sequencer and choose **Export draft as MIDI** or **Export selected arrangement as MIDI**. The Type 1 file contains a shared 4/4 tempo track at the current master BPM and one named MIDI track per Beat Lab lane. It writes one pass, including pattern repeats, swing, instrument timing, and track volume at each hit. Early hits before the start land on the first tick. Muted and excluded solo lanes export as empty tracks. The drum tracks use channel 10. Sample audio, pan, and continuous mixer changes during a hit stay in Smallkan. [Standard MIDI File track layout](https://ich.music.mcgill.ca/classes/mumt306/SMFformat.html)

### Custom pad samples

Choose a pad, select **Import WAV sample**, and set **Trim start** and **Trim end** in seconds. **Save trim** updates the pad and sequencer playback. **Preview pad sample** plays the saved trim, and **Restore built-in sound** clears the assignment. Imports are local to this app profile and apply across patterns. Smallkan retains a copy of the original WAV. Use mono or stereo PCM or 32-bit float WAV at 8–96 kHz, up to 10 seconds and 8 MiB per pad. [WAV format reference](https://www.mmsp.ece.mcgill.ca/Documents/AudioFormats/WAVE/WAVE.html)

Under **Sample slices**, click the original WAV waveform or enter **Split at (s)** to create markers. Select a slice, preview it, and choose **Assign slice to pad** for the destination. A source can have up to 16 slices. Slice assignments save as independent trim ranges. The split markers are temporary while editing the source pad.

Enter a **Pattern name** and choose **Save as named pattern** to keep a snapshot of the steps, hidden bars, swing, dynamics, and instrument settings. **Load selected** recalls a snapshot and disarms pad recording. If the sequencer is running, it continues on the master clock with the loaded pattern. Edits are saved when you choose **Update selected** or save under a new name. The library holds up to 24 patterns on this device. **Save** and **Load** still use the quick slot.

During playback, choose **Queue for next bar** to start the selected pattern at its first step on the next master-clock bar. Requeue to replace the pending choice, or choose **Cancel switch**. Pad recording disarms when the switch lands. If an early hit for the outgoing downbeat has already sounded, the switch uses the following bar. An incoming early hit commits the switch before its downbeat.

In **Pattern arrangement**, add saved patterns, use **Up** and **Down** to order them, and set **Bars** for each entry. Each entry starts at step one and plays for 1–16 bars. Enable **Loop on playback** to repeat the whole arrangement. Without looping, the sequencer stops after the last entry while decks and the metronome continue independently.

Use **Add track** to layer up to four pattern chains, then choose **Track to edit** to add or reorder its patterns. Tracks start together on the master clock and keep their own swing and microtiming. The longest track sets the arrangement length. Shorter tracks rest until the next full loop.

Each track has **Volume**, **Pan**, **Mute**, and **Solo**. Older saves open at 100% volume and centered pan. While stopped, save the draft's mixer settings with **Save as named arrangement** or **Update selected arrangement**. During playback, **Save live volume and pan** stores those two settings for the playing arrangement. Live mute and solo apply to the current run.

While stopped, pick **Track to edit**, then use **Track automation** to add, edit, or remove volume and pan points at numbered bars. Volume points multiply the track fader. Pan points offset the track pan, within the stereo range. Choose **Step** to hold each value until the next point or **Linear ramp** to glide between consecutive points for each control. The ramp holds its last value and starts fresh each loop. The mode and up to 64 points per track save with the named arrangement. Older saves open in Step mode.

The automation timeline shows separate Volume and Pan curves for the selected track. Click a lane to add a point at the nearest bar and clicked value. Drag horizontally to move between bars and vertically to adjust the value, or use the arrow keys. Select a point and click **Delete point** or press **Delete** to remove it. If the destination bar already has a point for that control, both points stay in place. Use **Update selected arrangement** or **Save as named arrangement** to keep the timeline edits in a named save.

Use **Undo automation** and **Redo automation** to reverse point edits. With the automation editor focused, press **Cmd/Ctrl+Z** to undo or **Cmd/Ctrl+Shift+Z** to redo. **Ctrl+Y** also redoes an edit. A completed drag counts as one edit. Each track keeps its last 64 point edits while editing the draft. Loading an arrangement or reopening Beat Lab starts a new history.

Use **Save as named arrangement** to keep a copy of the tracks, bar counts, mixer settings, and loop setting. **Load selected arrangement** opens that copy for editing. During playback, **Queue saved arrangement** switches to the selected save on the next available master-clock bar. If the next downbeat has already sounded early, the switch uses the following bar. The library holds up to 24 named arrangements with up to 24 entries per track, alongside the existing draft. Playback resolves the referenced patterns when you start or queue an arrangement. The step editor and pad recording follow Track 1 during arrangement playback.
