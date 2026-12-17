# Development and device verification

Use the commands in README.md. The production build type-checks strict TypeScript and bundles local assets. The browser integration script serves dist on a temporary loopback port. Electron tests use a fresh user-data directory and close their own application window. For a reproducible original practice pack, install the analysis requirements and Pillow, then run python scripts/compose.py. The checked-in assets require no generator at runtime.

## Manual listening pass

1. Select laptop speakers or headphones in system settings. Start at a comfortable volume. Load Night Transit on A and Tidal Motion on B.
2. Isolate A, then B, then the centre. Confirm you hear the intended track at each extreme and both in the centre. Pause and resume each deck independently.
3. Seek on the overview and detail waveforms. Check that the playhead, elapsed time and sound agree. Listen for clicks while seeking repeatedly.
4. Turn each EQ band down, open channel volume controls and sweep the filter. In FX Studio turn the echo and reverb sends up and down. Check that each control audibly affects its own channel.
5. Establish a cue, seek away and trigger it. Loop four beats, halve/double the loop, and release it. Verify repeat timing by ear.
6. Play A, start B and sync B. Listen to both kick drums. Change tempo, re-sync, and compare the beat at the beginning and end of each song. Listen for the pitch change.
7. Trigger all sixteen pads. Play and edit the sequencer over a song. Try mute, solo, instrument volume, pattern generation and recovery after save.
8. Switch experience modes and workspaces during playback. Approve a transition, take over its fader halfway, and verify control returns immediately.
9. Record both decks with percussion. Stop, save and listen to the exported mix. Compare its balance to live playback.
10. Disconnect networking after installing dependencies. Reopen the app, import an authorized file, correct metadata, practice a lesson and restore saved settings. Repeat with Python unavailable.

Record the operating system, audio device, sample rate, track IDs, action and observed result for failures. Speaker playback, audible artifacts, real device latency and long sessions need human verification. Automated signal tests do not measure audience response or artistic quality.

## Extended regression run

Use SMALLKAN_SOAK_SECONDS=600 npm run test:reliability for a ten-minute software soak, or a value up to 3600 for one hour. Run on the target laptop with its normal audio device and power settings. Repeat manual listening with local audio while retrying and cancelling analysis. The automated test exercises real audio nodes and measured output, and reports its actual checks. Device scheduling, output latency and perceptual artifacts need separate observations.

## Dynamic timing and dropout investigation

Create two tempo points on a local test track, reopen the application and compare waveform bar spacing around each point. Create a loop that crosses a tempo boundary and sync another deck at a known point. Confirm the local BPM and phase by listening, and re-sync after a later tempo change. The master sequencer stays at its chosen BPM.

Open interruption diagnostics before testing device changes or system sleep. Record context events, clock stalls, late-step counts and the measured maximum lateness together with the output device and symptoms. Intended pauses and heavy JavaScript can create software observations. Device underruns require native diagnostics. The automated reliability test supports 10–3600 seconds; the current default is twenty minutes.

## Tempo estimation and master following

The current default reliability run is twenty minutes. Use SMALLKAN_SOAK_SECONDS=30 npm run test:reliability for a quick targeted check, or values up to 3600 for a one-hour software soak. The flow verifies a known pulse render, phase continuity, repeated source tempo boundaries, master changes, manual takeover and disposal.

For listening, import authorized changing-tempo material and compare estimated points in the first 90 seconds against the audible beat. Correct missing or inaccurate points, choose a master tempo within ±25% of every segment, and enable Follow master on each deck. Listen across boundaries, loop wraps and master changes. Verify manual tempo control releases following. Record pitch artifacts and any interruptions alongside the diagnostics counters. Continuous following adjusts playback rate and changes pitch. Native and device-level validation remain required.

## Key-lock listening and complex-rhythm regression

Run npm run test:key-lock for offline stereo pitch and steady-state signal checks. The reliability command now defaults to twenty minutes with two key locks, master following and sequencing. Use SMALLKAN_SOAK_SECONDS=30 npm run test:reliability for a shorter targeted run. The full report includes processor short-block counts as well as sampled master output and timing counters.

Listen to authorized music with vocals, sustained chords, sharp percussion and stereo detail at 0.75× through 1.25× rates. Compare locked and unlocked paths, test cue timing and loop seams, and record any warm-up gaps or transient smearing. The current key-lock path adds uncompensated processing latency, so mixed locked/unlocked decks and pads need listening evaluation. Compare estimated tempo changes on complex rhythms with manually verified beats before relying on following.

## Multi-bar rhythm verification

Run npm run test:beat-lab for actual fourth-bar audio, swing timing, live scheduling edits and metronome transport independence. In Beat Lab, select 64 steps, edit bar four, shorten to 16, expand again and confirm the note remains. Save and reopen the app to verify the length, hidden notes and swing setting.

For listening, place hits on alternate sixteenth steps to hear swing, run the metronome over each deck, and check the bar accent. Stop the pattern while the click continues, then stop the click and confirm silence. Master recordings include metronome output. Key-lock latency against clicks and pads remains a listening consideration.

## Smart playlists and exchange verification

Browser and Electron flows create smart rules, verify combined filters, toggle a favorite and observe live results, reload saved rules and round-trip both manual references and smart definitions. Browser rule editing and export also run offline. Native export rejects malformed, oversized and path-bearing documents before its save dialog, and respects cancellation. Existing ordinary playlists and imported audio remain covered by version-one storage migration checks.

Use SMALLKAN_SOAK_SECONDS=1200 npm run test:reliability for the twenty-minute milestone run. This keeps the existing dual key locks, continuous following, swung multi-bar sequencer, metronome, repeated master changes and resource cleanup assertions. Playlist rules and import/export do not enter the audio engine. During a listening pass, edit rules, import/export playlists and load queued tracks while another deck plays; record any audible interruption separately from software counters.

The reliability harness builds an immutable temporary engine bundle and serves a minimal gesture-start page. It avoids development-client reloads and a second application audio context. Minute checkpoints are saved to test-results/reliability-progress.json and a successful final report to test-results/reliability.json. Failure output includes the latest checkpoint and any observed page navigation/crash events. The temporary bundle, HTTP server and browser are cleaned up after each run. Browser/Electron application workflows remain separate integration checks.

## Queue progression and text playlist verification

Choose Queue → Automatic progression → Deck A, start A, and let it finish naturally. Confirm the head loads/starts on A and disappears from the queue. Pause, loop and seek without a natural ending; the queue should stay unchanged. During a slow automatic load, turn progression off or take manual control and confirm the late decode cannot replace/start a track. Fail a media load and confirm the head remains. Reopen and confirm progression is Off. Loading gaps and key-lock latency require listening checks.

Import an M3U/PLS with a relative file reference, choose its audio explicitly, and compare order after export/import. Desktop file URLs should point to actual private/practice media; browser files use smallkan identities. Check missing media, Unicode/Windows paths, mismatched PLS counts, unsupported streams, ambiguous filenames and cancellation. JSON still round-trips live rules, while text exports a snapshot. The immutable twenty-minute audio harness now also exercises real natural-end queue progression and rejection of cancelled decoded loads before its sustained playback interval.

Clock-stall event details now include wall/audio interval advances. The harness records a completed-interval snapshot before evaluating assertions and saves failure context in test-results/reliability-failure.json. A shorter successful retry must be reported separately from a failed full-duration attempt.
