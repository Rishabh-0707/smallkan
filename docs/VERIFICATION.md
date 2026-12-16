# Verification results

Verified on macOS arm64 with Node 26.10, Electron 45.7.0 and Python 3.13.

| Check | Result |
|---|---|
| Strict TypeScript and Vite production build | Passed |
| ESLint | Passed |
| Vitest | 9 tests passed |
| Python DSP regression suite | 3 tests passed, including all six score references |
| Playwright browser workflow | Passed |
| Playwright Electron workflow | Passed |

The integration workflows complete all eleven guided lesson predicates, exercise playback, mode continuity, cue, looping, seeking, EQ, crossfade, keyboard focus, pattern save/recovery, pad triggering, sequencer playback, audio import, content deduplication, session restore and approved blend cancellation. They export and decode the recorded master and require a nonzero PCM peak. Electron additionally verifies the isolated renderer, SQLite/FTS lookup and Python tempo/key estimates.

A temporary local checkout with the same source and lockfile was used because Documents on-demand storage stalled dependency reads. The verified source and build were copied back to the workspace.

Human listening, actual device latency, long-session stability and Windows/Linux execution remain pending. Follow DEVELOPMENT_GUIDE.md for listening checks.

## Beatgrid and analysis recovery milestone

Build, lint, nine Vitest tests, browser and Electron workflows, and the Web Audio reliability flow passed for this milestone. Electron additionally checks persisted downbeat edits, an intentionally missing analysis executable, successful retry, manual correction preservation, interrupted-job recovery and playback afterward. The stress flow checks sixty transport cycles, a wrapped loop, latest-load ownership, failed decode preservation, sixteen sample triggers, sequencer stop and context disposal. Device listening and extended performance soak tests remain pending.

## Cancellation, automatic retries and longer playback

Build and lint passed, with fourteen Vitest tests and three Python DSP tests. New unit coverage checks automatic recovery, retry bounds and delays, cancellation during backoff, queued cancellation, late-result rejection and interrupted waiting jobs. Electron checks a persistent worker failure cap, automatic recovery after restoring Python, active process cancellation, restart after cancellation and continued playback. The browser workflow passed.

The two-minute real Web Audio soak passed with 120.2 seconds of audio clock time and 477/477 nonzero output checks. It ran dual looped decks with the sequencer, crossfader/EQ changes and pad triggers. The test supports 10–3600 seconds and has a bounded runtime deadline. Hardware audio dropout measurements and listening remain pending.

## Dynamic grids, diagnostics and five-minute playback

Strict TypeScript/Vite build, lint and 21 Vitest tests passed. Three Python DSP tests passed. Desktop integration verified editing and persisting a tempo-change map, rejecting invalid native grid updates, reloading corrected data and using diagnostics controls. Existing browser and Electron audio, recording, analysis recovery and cancellation workflows passed.

The extended real Web Audio run passed with 300.1 seconds of dual-deck/sequencer audio-clock time, 1191/1191 nonzero master-output checks, zero missed sequencer deadlines and zero observed audio-clock stalls during its monitored interval. Deliberate suspension and scheduler delay before the interval triggered the expected diagnostics. A separate short run checked dynamic-grid phase sync and the final master-clock initialization.

Testing used the local verification checkout because Documents uses on-demand storage. Verified source and launch assets were copied to the workspace. These observations cover software timing and output signal. Device-level underruns, perceptual artifacts and full-performance listening remain pending.

## Automatic tempo-change detection and continuous following

Build, lint and all 24 Vitest tests passed. Five Python DSP tests passed, including six constant original arrangements, known synthetic 120→100→150 BPM transitions, interrupted pulses, silence and invalid input. Desktop integration imported a real changing-tempo WAV, verified estimated change points and coverage in SQLite, and exercised following controls and manual release. Existing browser, recording, recovery and cancellation workflows passed.

An initial extended following run detected phase drift. The scheduling update now uses one AudioContext timestamp for cursor integration and automation, with a 750 ms bounded horizon. The corrected 80-second check and the full ten-minute run passed.

The extended run completed 600.1 seconds with 2344/2344 nonzero master-output checks, no beat-phase failures, zero late sequencer steps, zero clock stalls and zero follower scheduling deadline misses. It crossed repeated source tempo boundaries and loop wraps, changed master tempo every 240 checks, and verified resource disposal. An offline rendered pulse train matched evenly spaced master beats within 1 ms. Additional short regressions verified unsupported-tempo rejection, safe release after an edited map, manual takeover and restart of an ended following track.

Testing used the local verification checkout and the verified source and launch build were copied back. Tempo-change detection covers the first 90 seconds and regular low-band pulses. Broad musical accuracy, pitch-preserving stretch, hardware underruns and perceptual listening remain pending.
