# The audio engine

A sample is one measurement of air pressure. A sample rate of 48 kHz means 48,000 measurements per second per channel. Decoding expands a compressed file into a PCM buffer. The device renders small blocks from a connected graph. Smaller blocks can reduce latency but give the device less time to finish each block. Use system output settings to select a device.

## Signal path

Deck buffer → channel trim → low shelf → mid peaking EQ → high shelf → high-pass → low-pass → dry signal plus parallel delay and convolution sends → channel volume → channel analyser → crossfader → master bus.

Synthesized pad buffers feed individual gains into the master bus. A high-ratio dynamics compressor provides basic peak control. The master gain feeds the speaker analyser, output and recording destination. Headphone cue buses, multitrack taps and true-peak brickwall limiting remain planned. A recording contains the post-master mix, including pads and effects.

A gain of 1 preserves amplitude, and doubling amplitude adds roughly 6 dB. Start at moderate output volume. Low EQ changes the kick and bass, Mid changes much of the body, and High changes air and cymbals. The bipolar filter removes highs as it moves left and removes lows as it moves right. Parameters approach their new values over milliseconds. Transport source replacement still needs click testing.

## Transport

A deck stores a source offset, the time of its last start or rate change, a playback rate and optional loop bounds. Its position advances by elapsed audio-context time multiplied by the rate. Pause captures the current offset. Seek creates a fresh buffer source at the requested position. Native buffer-source looping wraps inside the selected region. Hot cues store source seconds. Rate changes preserve the current cursor but change pitch. Key lock needs a separate time stretcher.

The crossfader uses cosine for A and sine for B over a quarter circle. Their squared gains sum to one. Identical correlated tracks can still sum louder at the centre. The limiter, headroom and actual meters help manage this.

## Clock and grids

A beat lasts 60/BPM seconds. A 4/4 bar lasts 240/BPM seconds. Sixteen sequencer steps cover one bar. The first playing deck sets the master tempo and origin when transport is idle. A 24 ms timer fills a roughly 95 ms scheduling horizon. Each sound starts at a specified AudioContext time. The timer wakes the scheduler and the audio device determines playback time.

Sync matches a track playback rate to a playing reference deck, or the master tempo when the other deck is paused. With two known grid origins, it also aligns fractional beat phase at the instant of sync. Re-sync after seeking or a delayed manual start. Constant-tempo projected beat markers assume regular time. Browser estimates without a grid origin use a provisional zero origin for display. Phrase detection and dynamic beatgrids need further work.

## Observe and verify

Waveform detail reads decoded channel samples and the overview summarizes peaks across channels. The white playhead follows source time. The master meter reads real time-domain samples. User-interface refresh timing does not determine audio cursor position. The recorded master can be decoded and inspected for nonzero PCM in the integration test. Perceptual quality, speaker routing, long-session stability and end-to-end latency require device tests.

## Dynamic beat timing and diagnostics

The grid integrates beats per second over each constant-tempo segment. Its inverse converts a beat number back to source seconds. Waveform markers use the inverse map, and loops add a requested beat count before converting their end position to seconds. Sync reads the current local tempo and aligns fractional beat positions using the same map. Tempo nodes can lie between beats. Sync remains an instantaneous operation, and continuous tempo-following or audio warping requires a later engine milestone.

A 300 ms observation timer compares AudioContext time with monotonic wall time during active transport. A substantial audio-clock shortfall creates one event per stall episode. A normally advancing audio clock during a late timer wake leaves the stall counter unchanged. Context state transitions and sequencer deadlines supply additional measured events. These counters diagnose possible interruption sources. Native hardware underruns and audible dropout detection remain open. Monitoring timers and context listeners are disposed with the engine.

## Continuous master following

Each following deck schedules source playback rate as masterBPM/localSourceBPM. The planner advances source time to the next tempo boundary or loop end, converts that boundary to AudioContext time, and schedules its next rate. Loop wrapping restarts at the selected source region with its corresponding local tempo. The bounded plan is refreshed every 24 ms with a 750 ms horizon.

The authoritative cursor selects the latest scheduled rate segment at one captured AudioContext timestamp and integrates elapsed source seconds from that segment. The same timestamp anchors new automation, avoiding cumulative error from separate clock reads. A single AudioBufferSource continues through tempo transitions. Manual rate changes cancel future automation while preserving current source position.

Changing master tempo preserves the master beat position and updates follower plans. Enabling following aligns fractional beat phase. Changing a map outside the ±25% range releases following. Deadline misses are recorded. Stalls longer than the look-ahead can still cause drift and need re-syncing. This Web Audio implementation changes pitch with rate and requires native benchmarking and listening before professional performance claims.

## Key-lock audio path

When enabled, the deck source feeds a local AudioWorklet using the SoundTouchJS WSOLA/pitch pipeline, then enters the existing channel trim, EQ, filters and effects. The processor mirrors the source playbackRate and applies reciprocal pitch compensation. Source cursor timing remains governed by the existing rate plan. The processor adds buffering latency, which is currently uncompensated.

A silent zero-valued input drains remaining output after natural source completion. Commanded pause/seek disposes the old processor and resets its buffers. The adapter acknowledges a dispose message and returns false from processing so obsolete processors can terminate. Engine shutdown drains pending disposals. Processor failure restores direct playback at the current source position.

Fixed windows reduce rate-change buffering variation but do not eliminate short blocks. Startup and rate-change short-block counts are exposed as DSP supply observations. Native device underruns, physical cue latency and perceptual quality need separate measurements.

## Multi-bar rhythm clock

The beat pattern stores four bars of note data, with an active length of 16/32/64 steps. A swung step's audio time is epoch + (index + oddStepDelay) × 15/BPM. Alternate steps receive a bounded delay of 0–0.5 step durations. Beat and bar boundaries stay fixed.

A single look-ahead clock serves sequencer and metronome flags. Metronome clicks occur on every fourth step, with an accent every sixteenth step. Transport-owned node sets permit stopping either source independently. Tempo and swing edits cancel future nodes and rebuild their schedule. A bounded map of scheduled ticks tracks consumed indices so a changed swing offset cannot repeat a step already due. Shutdown cancels all rhythm and pad nodes and releases the timer.

The metronome is mixed and recorded on the master bus. Headphone-only click routing and compensation for key-lock processing latency remain future audio-routing work.

The shared rhythm clock now schedules 200 ms ahead. Step, instrument, preset, length and swing edits cancel future rhythm nodes before rescheduling. Existing sounding one-shots complete naturally.

Clock diagnostics retain a bounded 120-sample history with context state, demand and millisecond wall/audio deltas. Snapshots copy sample/event objects. resumeAudio resumes the existing context and observes clock movement for up to 1.5 seconds after resume resolves, preserving graph, deck and diagnostic state. Browser resume itself may remain pending if the platform cannot activate audio. No automatic suspend/restart is attempted on clock-stall detection.

Deck start now shares a bounded readiness promise that requires resume resolution and subsequent currentTime movement. The deadline covers both phases and clears its timer/poll on settlement. Concurrent starts do not duplicate readiness checks. Pausing an active source bypasses resume so an interrupted backend cannot block Pause. Other audio activation paths check readiness when the context is not running.

Preloaded handoffs schedule the incoming BufferSource at outgoing end minus overlap on the same context clock. Cross-gain curves use 129 equal-power samples. Zero overlap switches gains at the shared source boundary. The incoming channel exposes its scheduled track before onset; history is emitted when the clock passes the start, and ownership transfers at fade end. Cancellation removes a future source or leaves an already-started overlap playing with gains held for manual control. The existing engine timer monitors completion, but source start and gains use native audio scheduling. Disposal cancels handoffs. Key-locked/following/looping and busy destination paths are rejected.

setTempo and setPattern now call pumpClock immediately after rescheduleClock when the rhythm timer is active. Previously rescheduleClock could select a step only 1 ms ahead, yet scheduling waited for the next 24 ms interval callback. The resulting 1–23 ms deadline gap matches the observed late-step scale. The existing consumed-step watermark, cancellation rules and 200 ms horizon remain unchanged. The regression freezes interval wakes and edits five milliseconds before a boundary to verify synchronous note refill for both setters.

Sequencer stepLevel combines enabled/mute/solo state, instrument volume, per-step velocity and a deterministic probability decision derived from seed/voice/absolute step. Replanning a future step cannot reroll it. Zero-level or rejected hits allocate no BufferSource; accepted hits use the existing graph and source gain. Timing, consumed-step deduplication and the immediate look-ahead refill remain unchanged. Pads and metronome do not use the per-step matrices.

Per-instrument late microtiming adds 0–50 ms to the native source start timestamp, leaving nominal consumed-step timing unchanged. Sequence sources carry nominal-time and voice/absolute-step metadata. Replanning cancels future nominal steps, retaining delayed tails whose nominal step is already committed; stopping cancels all. Pad overdub samples current AudioContext time, chooses the nearest swung sixteenth, wraps into the active pattern, and records full velocity/chance. It cancels a matching still-future scheduled copy and suppresses that occurrence during replanning to avoid replaying the live monitor. Already started sources remain audible. Suppression state is bounded by nearby step times and cleared when the pattern stops.

Continuous following now keeps an unchanged automation plan while more than 500 ms remains in the existing 750 ms scheduling horizon. This reduces native rate automation writes from roughly once per 24 ms timer wake to roughly four refills per second per deck. A changed track, loop or target tempo triggers a fresh plan on the next call. Clock-stall diagnostics and qualification thresholds remain in effect.

The explicit Resume audio action can suspend and resume the existing context once if the running clock stays frozen for 400 ms after the initial resume. It then checks for new audio-clock advance within the existing 1.5-second readiness deadline. The graph, sources and diagnostics stay attached to the same context. Ordinary transport uses the original readiness check.

During playback, three successive 300 ms observations with unchanged audio time trigger automatic recovery through the same readiness check. The engine attempts recovery once per frozen audio-clock reading and records the result. Slow but advancing audio and delayed UI callbacks still contribute their ordinary diagnostics and do not trigger a context cycle. The existing context keeps its playing sources and schedule. Recovering a stalled context does not remove a dropout caused by a hardware route change.

Signed instrument offsets shift sequenced starts by up to 50 ms from the swung grid. Look-ahead schedules early hits against the audio clock. Replanning preserves an early hit whose source has already started and preserves a delayed hit whose nominal step has passed. A newly scheduled start is bounded by the current audio time. MIDI input feeds the same pad command as clicks and keys, with normalized Note On velocity applied to live gain and recorded step velocity.
