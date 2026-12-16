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
