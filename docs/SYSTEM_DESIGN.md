# System design

The initial repository was empty. The implementation is a modular monolith with one desktop window, a renderer-owned Web Audio graph, a main-process library service and a bounded analysis subprocess. The production window loads its bundled files through the secure smallkan scheme.

```mermaid
flowchart LR
    Keyboard --> Commands
    Controls --> Commands
    Commands --> Transport
    Transport --> WebAudio
    WebAudio --> Output
    WebAudio --> Recorder
    Commands --> Lessons
    Library --> Bridge
    Bridge --> SQLite
    Bridge --> MediaFiles
    Bridge --> Python
    Python --> Features
    Features --> Ranking
    Ranking --> Preview
    Preview --> Approval
    Approval --> Commands
```

## Decisions

- **Audio authority.** One audio context owns both decks, the drum sampler and the musical clock. A view switch changes the controls on screen while sources continue rendering.
- **Typed operations.** The renderer dispatches a discriminated command union for playback, seeking, EQ, tempo, crossfading, samples and sequencing. The dispatcher checks finite values and resolves deck targets. DSP parameter setters enforce bounds. The local recommendation engine returns a typed transition plan. A bounded blend requires approval, and manual mix adjustments cancel it.
- **Module boundaries.** The audio package handles scheduling, transport and the signal graph. The beat package supplies deterministic voice buffers and pattern data. Music library adapters handle file import, tags, integrity, persistence and background analysis. The intelligence package ranks candidates and plans transitions. The renderer coordinates views, lessons and settings.
- **IPC.** The sandboxed preload exposes ten fixed methods. The main process checks the sending frame, origin, data types, identifiers and byte limits. SQLite is accessed through prepared statements. Import writes a private audio copy before committing metadata and its search entry together.
- **Offline preview.** The Vite browser build uses IndexedDB and a lightweight tempo worker. The Electron build adds SQLite FTS5 and Python key estimation. Both use the same audio engine.
- **Resource ownership.** Import runs one file at a time. Only loaded decks hold decoded full-length PCM after import. Load generations discard stale decode completions. The short-lived analysis process reads at most 90 seconds of downsampled mono audio. Sample nodes disconnect on completion. The fixed channel graph lasts for the session.
- **Recovery.** A failed decode retains the previous deck. An interrupted analysis job reopens as unavailable, and the user can enter tempo/key. Sessions reopen paused. Original media remains untouched.

## Engineering limits and evolution

Decoded PCM costs channels × sample rate × seconds × four bytes. A four-minute stereo song at 48 kHz occupies about 88 MiB before analysis, decode scratch and browser overhead. Import currently caps encoded size at 100 MiB and duration at twenty minutes. Whole-buffer decode, linear rendering of the track table, renderer-bound waveform preparation, and look-ahead scheduling require profiling on larger libraries and during long sets.

The initial engine contract covers deck loading, transport, control parameters, sync and pad triggering. Read models, routing and recording need a complete adapter before native integration. Compare reference PCM, cursor timing, automation and disposal under both engines. Native JUCE licensing, bounded command queues, device changes and latency measurement are explicit migration gates.

Future accounts, synchronization and asynchronous inference can use a stateless Spring Boot service, PostgreSQL, Redis, S3 and SQS. The transactional outbox, explicit opt-in and rights checks precede any uploads. The full requirements and feature matrix retain the proposed production and deployment architecture.

Analysis workers now support request-scoped cancellation, bounded retries and cancellable backoff. The single analysis queue retains ordering during retry waits. Native analysis is terminated when its owning window navigates or the app quits.

The grid module supplies common source-time/beat conversions for the UI, loop engine and sync. Manual tempo maps retain backward compatibility through optional track JSON. The diagnostics module stores bounded session observations independently of playback state and networking. Settings renders its measured counters and recent events. Device underrun reporting requires native audio support.

The following planner shares the piecewise tempo map with grid rendering and loops. It produces bounded future rate points, which both AudioParam automation and cursor integration consume. Each update captures one AudioContext timestamp. The main thread only schedules work. The audio device executes rate automation independently until the look-ahead expires. Following flags and plans are transient and manual operations can release them.

Set preparation uses a shared bounded schema and a revisioned SQLite/IndexedDB document. The controller records explicit engine playback-start events asynchronously. Collection writes, failures and retries stay outside the audio graph and transport scheduling.

Smart playlist evaluation is a pure library function over available track metadata and favorites. UI rules commit through the existing preparation controller and revision checks. Fixed exportPlaylist IPC validates a bounded document before opening a native save dialog. Browser import uses a user-selected file and no path resolution, remote fetching or audio-graph work.

The audio engine emits deck-tagged natural-end events. A separate QueueProgression controller handles persistence and loading through ports, keeping queue/storage logic out of the audio graph. Decoded automatic loads and context-resume starts both check a generation predicate. The UI exposes one selected deck and an Off switch. Native exportPlaylist now accepts a validated json/m3u/pls enum and generates text from validated reference data, never renderer-supplied filesystem paths. The pure bounded text parser is shared with native formatting tests.
