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

## Key lock, complex rhythms and fifteen-minute playback

Strict TypeScript/Vite build, lint and 24 Vitest tests passed. Seven Python DSP tests passed, including constant score references, regular changing pulses, silence, invalid input, missing pulses and complex fixtures with swung hats, snares, missing kicks and syncopated ghost notes. The changing complex fixture met its 1-second timing and 2-BPM tolerances. These fixture bounds do not establish general musical accuracy.

The browser and Electron workflows passed. Electron verified same-origin worklet loading, key-lock controls, tempo adjustment, eight pause/resume cycles and manual bypass. A simulated processor-error event restored direct playback. Dedicated offline stereo renders tested 0.75×, 0.8×, 1.2× and 1.25× source rates with and without key lock. Locked frequencies stayed within 0.5% of 440/660 Hz, with steady-state silent blocks below 1%. First audible output in these 48 kHz renders ranged from 98.7 to 106.7 ms. That startup delay is currently uncompensated.

The extended dual-deck/key-lock/following/sequencer run passed for 900.2 seconds with 3572/3572 nonzero master-output observations, zero sequencer late steps, zero clock stalls and zero follower scheduling deadline misses. Mapped source phase and loop checks passed. The two key-lock processors reported 2 and 116 short blocks respectively across 337500 processed blocks each after the warm-up baseline. Short blocks represent DSP output-buffer shortages and can affect transients. They are recorded even though all sampled master-output checks were nonzero.

The run also checked rendered pulse timing, unsupported master-tempo rejection, edited-map following release, ended-track restart, manual takeover, injected processor-error recovery, bypass and resource disposal. SoundTouchJS 2.1.1 dependencies are pinned and MPL-2.0 license/source notices ship with the build. Tests ran from the local verification checkout. Source, dependencies and launch assets were updated in the workspace.

Human listening, physical beat alignment with mixed locked/unlocked paths, latency compensation, transient/stereo quality and device underrun measurements remain pending.

## Multi-bar Beat Lab, swing and metronome

Build, lint and all 29 Vitest tests passed. Seven Python DSP tests passed. New unit coverage verifies legacy pattern normalization, later-bar preservation, saved swing, invalid grids and exact swung step timing. Browser and Electron workflows verify 64-step editing, bar-four notes, shorten/re-expand preservation, swing persistence after reload and independent metronome controls.

The focused live audio test played a fourth-bar kick through the actual graph, checked swung long/short event spacing, exercised rapid tempo/swing edits without duplicating sounded step indices, and verified that stopping the sequencer leaves the metronome running. Context and scheduler resources were released after stopping both transports.

An initial 60-second combined run observed one late rhythm step. The look-ahead was increased to 200 ms and all note/volume/mute/solo edits now cancel and reschedule future events. The final combined run passed for 60.2 seconds with 239/239 nonzero output checks, zero late rhythm steps, zero clock stalls and zero follower deadline misses. Both key-locked following decks, a 64-step swung pattern and metronome were active. DSP supply observations were 3 and 10 short blocks across 22500 blocks per deck. Prior fifteen-minute results remain documented above. This milestone used a targeted one-minute combined regression.

Source and launch assets were copied from the local verification checkout into the workspace. Device listening, cue-only metronome routing, and key-lock latency compensation remain pending.

## Local playlists, queue and playback-start history

Build, lint and all 34 Vitest tests passed. Seven Python DSP tests passed using a fully local temporary Python environment after the Documents environment hit on-demand file timeouts. Browser and Electron flows verify playlist create/add/reorder/rename/delete, queue ordering and successful-load consumption, actual transport-start history, and restart persistence. IndexedDB version-one migration retains an original audio blob. SQLite version-one migration retains existing table content. Native IPC checks reject invalid queue references and stale revisions. An unavailable queued track stays queued after a failed load. The reducer tests cover deduplication, reference preservation, queue entry identity, bounded history and conflict retries.

The targeted combined playback regression passed for 30.2 seconds with 120/120 nonzero output observations, zero late steps, zero clock stalls and zero follower deadline misses. Transport cycling, concurrent loads, decode-failure preservation and disposal passed. Key-lock processors reported 1 and 5 short blocks across 11300 blocks each. The deliberate scheduler-stall fixture now blocks 750 ms so it reliably exceeds the 200 ms look-ahead and a step interval; the former 250 ms block could validly avoid missing a scheduled step. No scheduling behavior changed in this milestone.

Source and launch assets were copied from the local verification checkout. Collection loading is manual and leaves the selected deck paused. Recent history tracks the latest start per distinct track, including resumes; it does not measure listening duration. Smart rules, playlist interchange and autoplay remain planned. Hardware listening and existing key-lock latency compensation remain pending.

## Smart playlists, JSON exchange and extended playback observations

Build, lint and all 41 Vitest tests passed. Seven Python DSP tests passed. Browser and Electron flows cover combined smart filters, live favorite updates, persistence after reload, manual/smart JSON round-trips, fresh imported identities, retained missing references and malformed-file rejection. Browser rule editing and export also passed offline. Playlist edits and file exchange left Deck A playing until explicitly paused. Native export validates size/structure before its save dialog and cancellation writes nothing. Existing migrations, analysis recovery/cancellation, recordings and key-lock controls continue to pass. No dependencies or media assets were added.

A development-served long attempt lost its execution context and produced no valid completion report. The reliability harness now builds an immutable temporary engine bundle, serves a minimal gesture-start page, records minute checkpoints, and reports navigation/crash context on failure. Its ten-second smoke run completed with all 40 output checks nonzero and resource disposal verified. The default duration is now 1,200 seconds; 10–3,600 seconds remain configurable. A new run removes the previous success report so stale results cannot represent an interrupted run.

The subsequent twenty-minute attempt was interrupted before completion. Its final saved checkpoint covers 1,029.7 seconds (17.2 minutes), with 4,080/4,080 nonzero output checks, zero context interruptions, zero clock stalls, zero late steps and zero follower deadline misses. These are observed checkpoints, not a completed twenty-minute pass; final processor totals and end-of-run disposal were unavailable for that interrupted run.

A completed targeted run then passed for 180.1 seconds with 714/714 nonzero output checks, zero late steps, zero clock stalls and zero follower deadline misses. Transport cycling, concurrent-load precedence, failed-decode preservation, rendered pulse timing, processor-error recovery, manual takeover and disposal passed. The key-lock processors recorded 5 and 25 short blocks over 67600 processed blocks each. These are DSP supply observations, not hardware underrun measurements.

Verified source and launch assets were copied from the local checkout. Reports and the smart-playlist screenshot are retained locally in test-results. The completed targeted pass and interrupted extended observation are reported separately. Physical listening, key-lock latency compensation, third-party playlist formats and automatic queue progression remain pending.

## Automatic queue progression and M3U/PLS exchange

Build, lint and all 52 Vitest tests passed. Seven Python DSP tests passed. Browser and Electron integration passed explicit external-media resolution, M3U8/PLS export/import, real native media URLs, natural-end automatic playback, exact queue consumption and restart-off behavior. The browser also delayed an automatic media request, took manual playback control, then released the request and verified that the late decode could neither replace the track nor consume its queue entry. Existing JSON/smart-list, recording, analysis retry/cancellation, storage migration, dynamic-grid and key-lock flows passed.

Unit coverage checks opt-in deck ownership, duplicate end notifications, failed/empty queues, persistence failure, manual takeover while loading/saving and compare-and-swap head changes. Parser tests cover UTF-8/BOM/CRLF, Windows/relative/file-URL references, numbered PLS ordering, counts/versions, stable identities, unsupported schemes/network/HLS, byte/entry bounds and newline injection. Native text exports were read back and their media URLs resolved to actual test-profile or practice files. External-player/device listening remains separate.

The immutable reliability harness now verifies real natural-ending queue progression with short audio buffers, verifies that pausing does not consume entries, and rejects a cancelled decoded automatic load before starting its sustained interval. Its preliminary ten-second run passed 40/40 output checks with zero timing diagnostics and disposal verified.

The full 1,200-second wall-time loop reached its final assertions and FAILED the clock-stall assertion. Its last saved checkpoint at 1,149.3 audio-clock seconds contained 4,560/4,560 nonzero output checks, no context interruptions, one clock-stall episode, three late rhythm steps (maximum observed 13.0 ms), and no follower deadline misses. The stall event occurred around 1,102 seconds of page wall time. No cause is established. These observations must not be described as a clean twenty-minute pass. The old harness discarded final totals on assertion failure, so exact interval totals and final processor counters are unavailable for this failed attempt; its checkpoint and failure phase are preserved in reliability-20m-failure.json.

Diagnostics now include the observed wall/audio interval values when flagging a clock stall. The harness saves a completed-interval snapshot before checking assertions and writes a separate failure report, while retaining the original stall assertion. Successful, failure and progress reports are cleared at the start of a new run to prevent stale-success confusion. A clean full-duration run remains a release gate; a shorter pass cannot replace the failed twenty-minute observation.

The first bounded follow-up failed its unchanged startup check because the audio clock did not advance during the 120 ms observation window. Its separate failure report was retained. This adds an unresolved startup/backend timing observation; it does not establish a cause or erase the full-duration clock-stall failure.

The final bounded retry passed for 60.2 seconds with 239/239 nonzero output checks, zero clock/late-step/follower diagnostics, successful recovery checks and disposal. Processor supply counts were 1 and 17 short blocks over 20800 blocks each. This validates the reporting changes and targeted flow; it does not qualify or erase either failed observation. Source, launch assets and local reports were synchronized to the workspace. Hardware listening and a clean full-duration result remain pending.

## Bounded clock evidence and explicit resume

This increment retains independent copies of the latest 120 wall/audio observations and exposes an explicit resume action. Unit coverage verifies bounds, snapshot isolation and reset. The targeted reliability flow resumes an intentionally suspended context and checks that the loaded track and transport remain intact. The prior full-duration failure is retained and its cause remains unestablished. Current verification results are recorded below after execution.

Build, lint, 53 Vitest tests, seven Python DSP tests and browser/Electron workflows passed in a fresh local verification checkout. Electron clicked Resume audio and verified the advancing-clock notice. The targeted 30.2-second real-audio run passed 120/120 nonzero output checks, zero late rhythm steps, zero clock stalls and zero follower deadline misses. It resumed intentional suspension without discarding the loaded track or playing state, then verified recovery/disposal. Key-lock supply counters recorded 2/8 short blocks across 10,400 blocks per processor.

An earlier workspace run reproduced the existing startup-clock failure, and native analysis was unavailable with the default interpreter lacking NumPy. Retrying with an explicit local DSP interpreter passed. On-demand workspace reads stalled other checks; results above use complete local source/assets and freshly installed pinned dependencies. No clean twenty-minute pass or device listening is claimed, and no root cause for the prior sustained-clock failure is established.

## Playback readiness and full-duration recheck

The previous deck start path trusted resume resolution and could schedule playback before the backend clock advanced. The new shared readiness task measures clock advance and bounds a pending resume as well as the observation window. Fake-timer tests exercise delayed clock activation, frozen clocks, indefinitely pending resume and closed contexts. Unit/build/lint results: 55 tests passed and strict build/lint passed in the local checkout. Seven DSP tests passed. Browser flow passed after its lesson sequence explicitly awaited Deck B playing before fading. Prior failures remain part of this document; an idle-sleep-prevented full-duration run is recorded below on completion.

The updated full-duration attempt FAILED before completing twenty minutes: the direct 250 ms probe observed no audio-clock advance after the last checkpoint at 1,031.7 seconds (4,080/4,080 nonzero checks). That checkpoint contained zero sampled stall episodes, three late rhythm steps (maximum 18.1 ms) and zero follower deadline misses. The test was run under caffeinate -i to prevent idle system sleep; this condition did not eliminate the failure. No root cause for the sustained backend stall is established. Failure evidence is preserved locally as reliability-stall-investigation.json.

The harness now records exact previous/current clock values, context state, processor metrics and a current diagnostic snapshot at the failing probe before throwing. The assertion is unchanged. Browser/Electron checks, 55 unit tests, seven DSP tests, build/lint and the ten-second audio check passed. Startup readiness is improved, but clean twenty-minute qualification remains unmet. No device listening or sustained-stall fix is claimed.

## Clean full-duration reproduction and qualification gate

The unchanged startup-readiness engine from 35ad24e completed 1,200.1 audio-clock seconds under macOS caffeinate -i, preventing idle system sleep. All 4,761/4,761 output checks were nonzero. There were zero context interruptions, clock stalls, late rhythm steps and follower deadline misses. Natural-end queue progression, manual takeover guards, rendered following pulses, loop/transport checks, processor failure recovery and final disposal passed. Key-lock DSP supply counters recorded 5 and 292 short blocks over 413,400 processed blocks each; these nonzero counts remain a quality limitation requiring listening.

A stricter qualification function now requires >=1,200 audio-clock seconds, >=2,400 probes, signal on every probe, zero interruption/stall/late/follower counters and disposed resources. It accepted the completed report. Full-duration harness runs now enforce this gate after saving their report; shorter diagnostic runs retain existing behavior. Unit tests reject incomplete, silent, interrupted and undisposed reports. Compact evidence is committed in docs/evidence/playback-1200s.json.

This run did not reproduce the intermittent stall. No additional engine/backend change was made, no timing assertion was weakened, and no root cause or permanent sustained-stall fix is claimed. Earlier failures remain valid evidence. The passing observation establishes one clean full-duration software run under the stated conditions; target-device listening and repeated long-session reproducibility remain open.

Final build/lint, all 56 unit tests, seven Python DSP tests, browser workflows and Electron workflows passed with the new qualification gate. Playback code was unchanged from the readiness update during this investigation.

## Preloaded handoffs and automatic crossfades

Build/lint and all 59 unit tests passed. Unit tests verify shared-boundary plans, equal-power gain curves, one-head decode caching, exact consumption timing, decode cancellation and restoration after schedule failure. Browser workflows passed an actual two-second crossfade, alternating deck ownership and queue consumption. A short real-audio regression verified nonzero sine-wave signal around both a zero-overlap boundary and a 200 ms overlap, completion and cancellation of a future source, plus existing transport/following/key-lock checks. Its ten-second monitored interval passed 40/40 output checks with zero timing faults; DSP short blocks were 0/4 across 3,500 blocks each. Seven DSP tests passed. Extended-run and final native results follow below.

Electron also passed the preloaded crossfade workflow. Its final empty-queue state can transition from destination ownership to Off quickly; the UI test accepts either final ownership state while requiring the correct incoming track and consumed entry. The outgoing boundary calculation was corrected to use the source start/offset/rate anchor rather than two independent currentTime reads. The initial extended attempt was deliberately stopped after that correction and is not counted as a completed result.

An additional cancellation audit found that an active fade curve must be cancelled/held before applying a manual blend target. This was corrected and the real-audio regression now takes manual ownership during an active overlap while preserving the incoming source. Earlier partial extended attempts were stopped for these corrections; the final extended attempt uses the corrected engine.

The final extended run completed 1800.1 audio-clock seconds (30 minutes), with 7102/7102 nonzero output checks, zero context interruptions, zero clock stalls and zero follower deadline misses. Recovery and disposal completed. It FAILED the unchanged strict clean qualification because of 4 late rhythm steps, maximum 23.2 ms. The report is committed as docs/evidence/playback-handoffs-1800s.json. Key-lock processors recorded 14 and 460 short blocks over 620200 processed blocks each. These observations are not hardware underrun or listening measurements.

The final native and browser flows passed the preloaded two-second crossfade and exact queue consumption; build/lint, 59 unit tests and seven DSP tests passed. One preceding short run failed its deliberate scheduler-delay diagnostic assertion before the sustained interval; the final extended attempt cleared that check. Initial long attempts were stopped for the source-anchor and automation-cancellation corrections and are not counted as complete runs. The extended workload exercises handoff fixtures before its continuous dual-deck/key-lock/following/beat/metronome interval, not repeated queue transitions for the entire half hour.

Source and launch assets were synchronized from the local verification checkout. Key-lock/following/loop compensation during handoff, physical gaplessness, musical phrasing and perceptual fade quality remain pending. Sequential mode and manual takeover remain available.

## Late-step correction and thirty-minute qualification

The previous live-edit path cancelled future rhythm notes and recomputed nextTime without pumping the scheduler. A next step as little as 1 ms away could wait for a 24 ms timer wake, producing an avoidable late event. Both tempo and pattern edits now refill synchronously. The real-browser regression fails on the previous engine with Pattern edit left the look-ahead empty and passes on the corrected engine. It also verifies tempo refill, absence of late diagnostics at that boundary and existing no-duplicate/live-edit behavior. Build/lint and all 59 unit tests passed; final integration and long-run observations follow below.

The corrected engine passed the full 1800.2-second audio-clock interval under macOS Chromium with caffeinate -i. All 7031/7031 output checks were nonzero; context interruptions, clock stalls, late rhythm steps and follower deadline misses were all zero. The unchanged strict clean-qualification gate passed. Gapless/crossfade boundary, active-overlap takeover and future-cancellation fixtures passed before the sustained dual-key-lock/following/sequencer/metronome interval. Transport, rendered pulse timing, recovery and disposal checks passed afterward. Evidence is committed as docs/evidence/playback-rhythm-fixed-1800s.json.

Key-lock DSP supply counters recorded 0 and 301 short blocks over 675000 blocks each. These nonzero DSP supply observations remain disclosed; sampled output continuity and clean software timing do not certify perceptual quality or physical device underruns. Build/lint, 59 unit tests, focused real-browser rhythm regression, browser/Electron application flows and seven Python DSP tests passed. Python tests used a local environment with pytest restored; no project dependencies changed.

The code correction addresses the reproduced near-boundary replan gap. This one clean full-duration result does not eliminate all possible OS/device stalls. Handoffs/crossfades are exercised as focused fixtures before the continuous interval, not repeated queue changes throughout the entire half hour. Earlier failed reports remain preserved. Source and launch assets were synchronized to the workspace.

## Step velocity and probability

Build/lint and 62 Vitest tests passed. Seven Python DSP tests passed. Browser/Electron workflows saved step-64 velocity/chance values, reloaded and verified persistence while retaining existing library, analysis, lesson and transition flows. Unit tests cover old defaults, matrix validation, hidden-bar retention, copying, level multiplication, mute/solo and chance stability across replanning/seeds/cycles.

The focused real-audio test verified that zero probability creates no hit source and quarter velocity reaches the actual playBuffer gain path. Existing fourth-bar audio, swing intervals, live-edit refill, duplicate-step protection, metronome independence and cleanup passed. Its near-boundary fixture now uses dense enabled steps so scheduling checks do not accidentally depend on a sparse pattern containing an upcoming note. The first sparse-fixture attempt failed that assertion; no engine timing threshold changed.

The targeted combined regression passed for 60.2 seconds with 239/239 nonzero output checks, zero late rhythm steps, zero clock stalls and zero follower misses, including gapless/crossfade/takeover fixtures and disposal. Key-lock supply counters recorded 5/11 short blocks across 22,500 blocks each. This milestone did not repeat the full thirty-minute test; the earlier clean full-duration evidence remains separate. Source/launch assets were synchronized from the local checkout. Device listening and MIDI/pressure velocity input remain pending.

## Quantized pad recording and instrument delay

Build/lint and 64 unit tests passed. Seven Python DSP tests passed. Quantization tests cover swung nearest boundaries, forward ties and loop-wrap indices. Pattern tests cover legacy zero delays, copies, persistence and out-of-range/invalid values. The focused real-audio regression records a pad into the grid, checks normalized recorded dynamics and disarming, verifies a 40 ms source delay, and preserves a committed delayed hit during live replanning. Existing swing, immediate refill, probability/velocity, multi-bar audio and cleanup tests passed. Final UI/extended results follow below.

Browser and Electron workflows passed after the recording test focused the currently visible bar-one cell rather than a hidden bar-four cell. They verify recording arm/stop, pad-key input, delay persistence and restart-disarmed behavior. The focused graph test also cancels an already pending sequenced copy when its monitored pad hit is overdubbed, verifying that only the immediate monitor source remains for that occurrence.

The requested 35-minute run completed its timed interval under macOS Chromium with idle sleep prevented. The audio clock advanced 2,099.9 seconds. All 8,323 output probes were nonzero, with zero context interruptions, late rhythm steps and follower deadline misses. The test failed the clock-stall assertion after one diagnostic sample measured 80.0 ms of audio advance over 307.9 ms of wall time. The sustained run used 15 ms and 30 ms instrument delays, with quantized recording and handoff fixtures exercised beforehand. Key-lock processors recorded 0 and 361 short blocks over 787,400 blocks each. The final recovery and disposal assertions were not reached. The compact report is in docs/evidence/playback-pad-recording-2100s.json. Physical device listening and a clean 35-minute result remain pending.

## Repeated 35-minute live set

The live-set mode exercises the real audio engine and preloaded queue controller with synthesized audio already decoded in memory. It alternates direct decks through gapless handoffs and 2- and 4-second crossfades while the sequencer and metronome run. A separate analyser probes deck output so the drums and clicks cannot mask missing deck signal. The test requires at least 2,100 audio-clock seconds, signal at every probe, clean diagnostics and resource disposal.

The first run stopped after 745.0 audio-clock seconds, 21 gapless handoffs and 40 crossfades. All 9,304 completed deck-mix checks found signal. A direct probe then found no clock advance while the context still reported running. Core Audio had just switched the default output to Bluetooth. The December 21 sustained-clock failure also coincided with a default-output change. These observations identify output rerouting as a likely trigger for the two failures. Evidence for the first live-set attempt is in docs/evidence/playback-live-set-2100s-first-attempt.json. The retry records the previous and current audio-clock readings and wall interval when a probe fails.

Continuous following now reuses its fresh rate plan and immediately replaces it after a tempo change. The automation regression and 30.2- and 90.1-second combined playback runs passed with zero timing faults. The explicit Resume audio recovery test simulated a frozen clock reading, performed a real suspend/resume cycle and verified that the playing source survived. The focused recovery run then completed 30.2 seconds with 120/120 nonzero output checks and zero timing faults during its monitored interval. Build, lint, 65 Vitest tests and seven Python DSP tests passed. The live-set workload exercises direct playback, while the combined workload also covers key lock and following.

The second system-output attempt stopped after 713.3 audio-clock seconds, 20 gapless handoffs and 39 crossfades. All 9,136 completed probes detected deck signal. The two failing readings were both 713.3867 audio seconds across 91 ms of wall time. Core Audio stopped and restarted Bluetooth playback on a different profile at the time of the failure. The separate 300 ms diagnostics sampler recorded zero stalls before the direct probe aborted. Evidence is in docs/evidence/playback-live-set-2100s-second-attempt.json. Browser and Electron workflows passed with the explicit recovery action.

The controlled silent-sink run passed 2100.11 audio-clock seconds in headless Chromium under macOS. It completed 58 gapless handoffs and 116 crossfades. All 26,903 deck-mix probes detected signal. The context reported zero interruptions, clock stalls, late rhythm steps and follower deadline misses. Disposing the engine closed the audio context and stopped both decks and the sequencer. See docs/evidence/playback-live-set-2100s.json. A clean 35-minute system-output run and physical-device listening remain open.

## Physical-output attempt with an automatic Bluetooth route change

The first unmuted physical-output run started on the MacBook Air speakers. It reached 1,268.65 audio-clock seconds with 35 gapless handoffs, 70 crossfades and signal on all 16,240 completed probes. Core Audio switched its default output to Bluetooth and opened the headset stream for Chromium at the time of the failed probe. The two audio-clock readings were identical across 81.6 ms. The direct probe failed before the sustained-freeze recovery threshold. Evidence is in docs/evidence/playback-physical-live-set-2100s-first-attempt.json.

The second attempt began with the Bluetooth headset selected. Core Audio confirmed the test process opened the Bluetooth output. After 221.24 audio-clock seconds, it had completed 6 gapless handoffs and 12 crossfades, with signal on all 2,833 completed probes. At the time of the failed probe, Core Audio reselected the built-in speakers and the audio clock showed no movement across 78.3 ms. Evidence is in docs/evidence/playback-physical-live-set-2100s-second-attempt.json.

## Physical-output live set and automatic clock recovery

The unmuted Chromium run passed 2100.02 audio-clock seconds through the MacBook Air built-in speakers. Core Audio confirmed the test process opened the built-in speaker output. The run completed 58 gapless handoffs and 116 crossfades. All 25,488 deck-mix probes detected signal, with zero clock stalls, context interruptions, late steps or follower deadline misses. Disposal stopped both decks and the sequencer and closed the context. Evidence is in docs/evidence/playback-physical-live-set-2100s.json. No separate acoustic measurement was made.

A separate browser fixture froze the reported audio clock, verified automatic recovery cycled the real context once, and checked that the playing deck kept its original source while the audio clock resumed. The following 30.3-second interval passed 120/120 probes with zero timing faults. Build, lint, 66 Vitest tests, seven Python DSP tests, and browser and Electron workflows passed. The successful physical run used the built-in speakers. The earlier Bluetooth-profile failures remain evidence, and a clean 35-minute Bluetooth run remains open.

## Native MIDI pads

The macOS Electron regression uses a virtual Core MIDI source and the native input bridge. It checks device appearance and removal, filters Note Off and zero-velocity Note On, and verifies the recorded velocity in the saved pattern. The same run confirms Chromium denies SysEx. The packaged Apple Silicon app opened the native backend and played a practice track. A physical controller listening check remains separate.

## Beat Lab MIDI Learn

The macOS Electron workflow learned a custom note and channel from a virtual Core MIDI source, reloaded the window, and recorded the incoming velocity via the saved mapping. Unit tests cover legacy defaults, custom mapping precedence and invalid or duplicate saved assignments. Core MIDI reported zero input ports before the virtual source was created, so physical-controller verification was unavailable.

## Beat Lab controller profiles

The browser regression uses two MIDI inputs to verify separate routing and portable mapping export/import. Unit tests cover migration of the existing Default mapping, JSON round trips, and rejection of unsupported versions, duplicates and oversized files. The macOS regression learns a controller profile with virtual Core MIDI, saves a JSON export to disk, imports it again after resetting the assignment, and verifies that the saved profile routes velocity after reload.

## MIDI transport and crossfader learning

The browser workflow learns a crossfader CC in Beat Lab and moves the fader in Mix Studio after switching views. The macOS Electron workflow uses virtual Core MIDI to learn and save Play, Cue, Sync and crossfader assignments, reload the profile, and verify resumed deck control, tempo sync and both crossfader endpoints. Unit coverage checks migration of pad-only profiles and separation of note and CC assignments.

## MIDI deck volume, EQ, hot cues and loops

The virtual Core MIDI workflow learns the new deck targets and reloads the controller profile before exercising them. It verifies both volume endpoints, the low EQ minimum and center, mid and high EQ at maximum, hot cue set and recall, and toggling a selected eight-beat loop. Unit coverage verifies legacy profile slots and separate note and CC conflict detection.

## Complete MIDI profile exchange

The browser workflow transfers pads and crossfader MIDI assignments between two inputs, then imports a version 1 pad file and verifies the destination crossfader still responds. The macOS Electron workflow exports a complete profile using virtual Core MIDI, removes the saved profile, imports it, and verifies the restored pad, transport, volume, EQ, hot cue and loop mappings after reload. Unit tests cover replacement semantics, legacy compatibility and rejection of malformed or conflicting assignments.

## MIDI recording calibration

Browser coverage samples eight simulated MIDI taps against scheduled metronome times and verifies a 50 ms offset, restoration after reload, and isolation from a second controller and mapping export. The Beat Lab audio-engine regression verifies that a delayed hit is written to the corrected earlier step while the monitor source starts at receipt. Tests cover duplicate taps, signed correction and bounds. Hardware timing remains a separate listening check.

## Beat Lab MIDI aftertouch

The browser and Electron workflows verify that polyphonic and channel pressure raise the stored velocity of a held pad and that release ends the pressure edit. The audio-engine regression checks input isolation, peak velocity, a single undo, and that pressure adds no new monitor hit. The native test uses virtual Core MIDI on macOS. Core MIDI reported zero input ports before the test, so physical-controller verification was unavailable.

## Named Beat Lab patterns

The browser and Electron workflows save two patterns, reject a duplicate name, and load a named pattern during playback. They verify that the sequencer stays running, pad recording disarms, and the named library survives a reload. They also exercise updating and deleting a snapshot and verify that the quick slot can still be saved and loaded.

## Bar-queued Beat Lab switching

The audio-engine regression checks scheduled sources on both sides of the bar, including the incoming pattern's first step, swing and early microtiming. It covers replacing and cancelling a pending choice, the cancellation cutoff after an early hit, and pad recording on the new pattern. The browser and Electron workflows queue a saved pattern and verify continuous playback. A separate 30.2-second playback regression passed all 120 signal probes with zero late steps, clock stalls, or follower deadline misses.

## Beat Lab pattern arrangement

The audio-engine fixture verifies a four-bar arrangement with three entries and a repeated pattern. It checks the scheduled source times at each downbeat, including an early hit, and verifies that the metronome continues after the sequencer stops. The browser and Electron flows verify reordering, bar counts after reload, one-pass playback, and removal of a missing entry. A separate 30.2-second playback regression passed all 118 signal probes with zero late steps, clock stalls, or follower deadline misses.

## Named arrangement loops and live switching

The Beat Lab fixture uses Chromium's silent output sink to verify repeated downbeats and a switch from a looping arrangement into a one-pass arrangement, with the metronome still running. The browser and Electron flows cover saving two names, restoring an older draft format, reloading the saved loop setting, and switching between saved arrangements during playback.

## Multitrack Beat Lab arrangements

The audio fixture verifies that two tracks can schedule the same pad around a shared downbeat, including an independent early offset. It checks source gains when muting and soloing, verifies that the shorter track rests while the longer track continues, and confirms that the metronome continues when the arrangement ends. The browser and Electron flows cover restoring a single-track draft, saving a layered arrangement, restoring saved mute, and changing mute and solo during playback.

## Beat Lab track volume and pan

The audio fixture checks gain and pan on scheduled sources, live changes while muted, and the values used by the next hit. An offline stereo render verifies that hard-left and hard-right settings isolate their respective channels and that 50% volume halves the peak of the same hit. The browser and Electron workflows check older defaults, two independent named mixes, and saving a live adjustment for the playing arrangement.

## Beat Lab track automation

The audio fixture checks distinct volume and pan values on the next bar, an unaffected second track, and reset at the loop boundary. The stereo render verifies that pan automation moves a sample tail already ringing when the next bar starts. The browser and Electron flows add, update, and remove points, then reload two named arrangements with independent automation.

## Linear track automation

The stereo render measures intermediate gains and pan positions within a ramp and checks the held value before the loop resets. The existing Step render checks a change at the bar boundary. The browser and Electron flows verify that a legacy draft defaults to Step and that saved arrangements retain different transition modes.

## Automation timeline

The browser and Electron workflows drag points in the Volume and Pan lanes, reject a drop on an occupied bar, move a focused point with the arrow keys, and verify the moved bar positions and original values after reloading a named arrangement. The Beat Lab audio fixture continues to verify Step and Linear playback.

## Direct timeline editing

The browser and Electron flows click both lanes to add points, delete a volume point with the lane button and a pan point with the Delete key, and drag both controls vertically. They verify the changed values after saving and reloading the named arrangement and confirm that occupied destinations keep their points.

## Automation undo and redo

The browser and Electron flows undo and redo point creation, deletion, and a completed drag with editor buttons and keyboard shortcuts. They verify that a rejected drop creates no undo entry, that switching tracks keeps histories separate, that a new edit clears redo, and that loading a saved arrangement resets the history.

## Beat Lab MIDI file exchange

Vitest covers pattern round trips, type 1 running status, quantization collisions, and malformed files. The browser and Electron flows load a local MIDI clip and verify the resulting step. The browser flow also downloads the exported MIDI file and checks its file signature.

## Multitrack arrangement MIDI export

Vitest reads the exported Type 1 file and checks the tempo track, lane names, absolute note ticks, swing, an early note before a pattern boundary, repeated entries, volume-derived velocity, and aligned track ends. The browser flow exports a named two-lane arrangement and checks that the downloaded file declares three tracks including the tempo track.

## Custom Beat Lab pad samples

The browser and Electron flows load a WAV onto an individual pad, reject an invalid replacement, save and restore trim after a reload, and restore the built-in sound. The audio fixture checks the trimmed starting frame, verifies that pad and sequencer playback use the replacement buffer, and checks the built-in buffer after reset.

## Waveform sample slicing

The browser and Electron flows split a WAV by clicking the waveform, add and remove a numeric split, preview a slice, and save two slices to different pads. Both assignments retain their ranges after reload and after clearing the source pad. The audio fixture also checks that two pads sharing a decoded buffer keep separate scheduler identities.
