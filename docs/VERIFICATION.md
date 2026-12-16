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
