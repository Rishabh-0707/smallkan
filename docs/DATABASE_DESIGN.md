# Local persistence

The desktop main process opens library.sqlite in Electron's per-user application data directory. Schema version 2 retains WAL and adds preparation storage. The track table uses a SHA-256 hexadecimal primary key and a JSON metadata document. The JSON document contains title, artist, genre, decoded duration, BPM, key, first grid beat, status, analysis version and available confidence. The audio directory holds media copies named by their hashes.

track_search is an FTS5 table containing the same ID and searchable title, artist and genre. Import writes to a temporary media file and renames it before the metadata commit. Metadata and search entries change in one transaction using bound parameters. An interrupted write can leave an unreferenced audio copy. The content hash supports deduplication and stable deck references. Binary waveforms are derived from the two loaded buffers. Analysis estimates remain cached with each track. Practice tracks load from a bundled manifest.

The browser preview uses a single IndexedDB transaction across tracks and audio blob stores. Small settings use namespaced local storage in both environments. Keys cover the selected experience/assistance levels, deck IDs, master volume, master tempo, crossfader, per-track cues, favorites, lesson step, keyboard assignments, saved pattern, corrections and recommendation feedback. Pointer positions, running audio and effect tails do not resume on startup. Audio recordings export to user files.

Versioned migrations should run before services start as new schemas appear. Extract TrackAnalysis, TrackCue, BeatGrid, Playlist, PlaylistTrack, AnalysisJob, Session and PerformanceEvent when history, ordering and relationships need SQL constraints. Add foreign keys and explicit BPM/state indexes before scaling. The full entity list is preserved in the master requirements. Future synchronization needs versioned records, device cursors, idempotent writes, deletion tombstones, conflict resolution and a durable transactional outbox. Establish consent rules before sending any data.

## Analysis job compatibility

Track JSON now optionally contains a job object with state, attempts and a bounded error string. Existing records without this field remain valid and require no SQL migration. Metadata mutations in the renderer serialize manual corrections and job commits so completion reads the latest manual values. Interrupted pending/running jobs reopen as failed with a retry explanation. Practice grid corrections stay in namespaced local settings.

## Cancellation and retry metadata

Job state now also supports RETRY_WAIT and CANCELLED. RETRY_WAIT stores nextRetryAt as a diagnostic wall-clock timestamp. Attempt counts increase only when an attempt begins. Backoff uses cancellable timers, while playback remains on AudioContext time. Each explicit run permits three worker attempts. Queue entries carry an in-memory request token and AbortController. The native cancellation endpoint matches the active request token before terminating its child. Updates check cancellation inside the serialized metadata mutation, preserving manual corrections and rejecting late results. Reopening marks interrupted pending, running and waiting jobs failed. Cancelled records are retained. No SQL migration is required for these additive JSON fields.

## Dynamic tempo maps

Track JSON optionally contains tempoChanges, an ordered array of at most 64 source-time/BPM points. BPM is bounded to 30–300, and times must increase strictly after firstBeat (zero when unknown) and before duration. The main process validates every local-track update. Base BPM and firstBeat supply the original grid before the first change. Beat count integrates each segment without resetting phase. Missing arrays preserve existing constant-grid behavior. Manual maps and metadata are committed together and retained by analysis retry.

## Estimated map provenance

Version 2 analysis optionally supplies tempoChanges and analyzedSeconds. The desktop validates and persists these with the existing track JSON. Legacy records stay usable and can be explicitly reanalyzed. Manual status preserves all corrected musical fields during background completion. Follow-master flags and scheduled automation remain transient engine state and reopen disabled.

Estimator provenance advances to spectral-grid-py/3 for complex-rhythm fallback. Existing cached results remain readable and can be explicitly retried. Key-lock flags, worklet buffers and short-block counters are transient. No database migration is needed.

## Pattern compatibility

Saved patterns now include optional steps (16/32/64) and swing (0–0.5) fields. New patterns retain 64 cells per instrument while steps controls their active loop length. The loader accepts consistent legacy 16- or 32-cell rows, infers their active length, defaults swing to zero and repeats their note content into four bars. Shortening an active loop retains hidden cells. Existing volume, mute and solo values are preserved. The metronome reopens stopped and remains transient session state.

## Version-two set preparation

SQLite adds preparation(id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, data TEXT NOT NULL). The single document contains playlists with ordered track IDs, queue items with unique entry IDs, and recent playback-start records. Startup creates the table and initial document without rewriting track metadata or audio. Browser IndexedDB version two adds a preparation store while preserving tracks and audio. Version-change handlers close old connections. Blocked upgrades request closing older tabs.

Shared schema validation bounds IDs, arrays, timestamps, names and a 1 MiB document. Native writes use parameterized compare-and-swap UPDATE against the expected revision. Browser writes compare revisions inside one read/write transaction. Renderer mutations serialize and retry conflicts three times. Queue entry IDs prevent a late successful load from deleting a subsequently requeued instance of the same track. Failed or superseded deck loads retain their entry. History stores wall-clock transport-start timestamps and makes no claims about listening duration.

## Additive smart rules and exchange

Playlist JSON optionally includes rules with text, genre, minBpm/maxBpm, source, favoritesOnly, sort and limit. Smart trackIds remains empty; results are derived from current track metadata/favorites. Existing manual playlists have no rules and retain reference ordering. Schema version two remains unchanged. The reducer rejects manual membership changes on smart lists. Shared validation enforces BPM 30–300, ascending bounds, limits 1–2,000, bounded text, supported source/sort values and UTF-8 document size. Unknown tempos remain unknown.

Exchange format is {format:"smallkan-playlist",version:1,playlist:{name,trackIds,rules?}}. Export omits the internal ID. Import validates the entire document and generates a fresh ID before the existing serialized revision-check mutation. Unsupported fields, malformed IDs, duplicate references, unknown versions and oversized files are rejected. No original/private audio is modified or included. A smart exchange document reevaluates on the receiving device and may produce different results.

## Automatic progression and external playlist drafts

Schema version two is unchanged. Automatic progression is transient controller state, limited to one deck and disabled on boot. consumeHead mutations require the expected first queue entry ID inside the existing compare-and-swap retry path. A concurrent reorder/removal cannot consume a different head or begin automatic playback. Manual takeover invalidates the load's generation predicate before installation and again after AudioContext resume.

Text imports stage ordered references in a view-local draft until all external filenames have explicitly selected media. Unresolved references are not opened or persisted as arbitrary paths. Existing smallkan IDs can remain unavailable references as in JSON. Selected media uses the normal hash/copy/import path; playlist creation commits atomically after resolution, deduplicating IDs in first-occurrence order. Text exports materialize smart results, while JSON continues to store rules. Files carry optional smallkan identity extensions for round-trip recovery.

Preloaded mode/duration and decoded cache are transient. Existing preparation schema is unchanged. consumeHead retains compare-and-swap semantics. A restoreHead mutation compensates a failed schedule by prepending the consumed entry when neither its ID nor track is already queued. Concurrent/manual cancellations during consumption also restore the head before scheduling. Once successfully scheduled, cancellation preserves the destination track and consumed identity.

Saved patterns optionally carry velocities/probabilities matrices and a uint32 chanceSeed. Matrices must match the 16 instrument rows and existing 16/32/64 row length, with finite values 0–1. Normalization expands legacy rows/matrices to 64 cells and defaults absent values to 1 and seed to 0. Arrays are copied to avoid aliasing saved data. Existing patterns remain valid without migration. Audio sample/media data is unchanged.

Pattern JSON optionally includes microtiming: 16 finite values in seconds between 0 and 0.05. Legacy patterns default to sixteen zeros and normalization copies the vector. Pad overdub changes ordinary enabled/velocity/probability cells through the existing pattern path; no new storage schema or media writes are needed. Recording-arm and occurrence-suppression state are transient.
