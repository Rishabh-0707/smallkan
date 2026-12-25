# Development roadmap

The master specification and feature matrix retain the full set of requested features. This draft prioritizes the first local two-song mix, eleven guided exercises, editable percussion and a transparent recommendation layer.

| Milestone | Deliverable | Dependency and release gate |
|---|---|---|
| Foundation and mixing | Isolated desktop shell, two decks, local library, audible mixer, loops, cues and original practice set | Build, integration and listening checks on target devices |
| Analysis and reliability | Improve sync and grid correction, cancellation/retry, confidence display and cached multiresolution waveforms | Validate an independent licensed collection, check silence and ambiguous tempo, profile imports and memory |
| Learning and beats | Improve lesson handoff, timing feedback, metronome, quantization, swing and multi-bar arrangements | Verify beginners can complete the eleven real actions and hear a synchronized overlay |
| A · Advanced intelligence | Beat/downbeat and phrase detection, embeddings, candidate previews and genre-bridge search | Audited data, independent timing references, listening comparisons |
| B · Creative production | Licensed stem inference, vocal slicing, basslines, layering, drops and scenes | Background model manager, cancellation, stem assets, remix permissions |
| C · Professional audio | Native C++20 engine, time stretch, independent cue routing, four decks, scratching, native effects and MIDI | License review, cross-engine conformance, measured latency and long-session soak tests |
| D · Controllers | Authenticated mobile pairing, tablet controls, mapping and macros | Unified event envelopes, revocation, device discovery and recovery |
| E · Personalization | Optional accounts, consent-based feedback, trained models, synchronization and cloud jobs | Rights review, local-first outbox, authentication, budget and operational approval |
| F · Performance ecosystem | Multitrack and retrospective capture, replay, visuals, lighting, requests, collaboration and authorized providers | Routing and event history, device tests, permission checks and per-provider licensing |

Track-specific constant-tempo beatgrid editing, explicit job retry, cancellation, automatic worker retry backoff and a two-minute transport soak are complete. The next release gate is benchmarking imports and repeated transitions during sustained playback on the founder's target laptop. Improve unrelated future modules only after the first-mix workflow is repeatable.

Manual dynamic tempo maps and software interruption diagnostics now cover the next local reliability step. Remaining work includes automatic tempo-change detection, continuous tempo-following and warping, native device underrun reporting, and device-level full-set listening and soak tests. Fixed-tempo approved blends remain available.

This milestone adds bounded automatic tempo-change estimates and continuous following of master BPM. Remaining timing work includes general music validation, smooth tempo ramps, live-onset phase correction, leader-deck following, pitch-preserving key lock and native scheduling. Long UI stalls and target-device listening remain release gates.

This milestone adds local pitch-preserving key lock and a complex-rhythm analysis fallback. Remaining audio quality work includes latency compensation, transient/stereo listening evaluation, broader rhythm validation, native device underruns and full-performance hardware tests. Existing source-time playheads remain uncompensated for key-lock latency.

Beat Lab now supports one-, two- and four-bar patterns, live swing delay, and an independent master-clock metronome. Remaining beat-production work includes velocity, probability, per-instrument microtiming, quantized pad recording, MIDI input/output, banks and cue-only metronome routing.

Local set preparation now includes ordered playlists, a persisted manual next-track queue and factual recently played starts. Smart rules and smallkan JSON exchange are implemented. Natural-end queue progression and the local M3U/PLS subset are now implemented. Intelligent automatic transitions, other playlist formats, full session replay and cross-device synchronization remain future milestones.

The full twenty-minute run reached its final assertions but failed on an observed clock-stall episode, with three recorded late rhythm steps. Investigating sustained device/clock behavior and obtaining a clean full-duration result remain release gates. Do not equate the passing feature flows or shorter regressions with clean twenty-minute qualification.

Direct-path preloaded source boundaries and timed equal-power crossfades are now available. Latency-compensated locked/following transitions, phrase/beat-aware intelligent automix and device listening qualification remain release work.

The avoidable live-edit replan gap is corrected and one full thirty-minute software run now passes the strict timing/signal/cleanup gate. Physical device listening, key-lock transient quality and repeated handoffs throughout a full set remain separate qualification work.

Beat Lab now includes manual per-step velocity and probability. Remaining production work includes per-instrument microtiming, MIDI/pressure input, quantized pad recording, banks and song arrangement.

Quantized note overdub and per-instrument late delays now work in Beat Lab. Optional four-beat count-in now supports quantized overdub. Erase, per-instrument replace, and recording undo are implemented. Signed microtiming and fixed-note native Electron and Web MIDI input with velocity-sensitive pad recording are implemented. MIDI Learn saves custom pad note and channel assignments. Per-controller profiles support portable JSON import and export of pad, deck and mixer mappings, with legacy pad-only imports. Eight-tap MIDI recording calibration saves a signed offset per controller. Polyphonic and channel aftertouch can raise the stored velocity of held MIDI hits. Physical controller testing and independent hardware latency measurements remain production milestones.

Beat Lab saves named patterns alongside the quick slot and can queue a pattern to start on the next bar. Named arrangements layer up to four pattern chains with independent bar counts, optional looping, and live bar-aligned switching. The Step and Linear automation timeline supports adding, deleting, and dragging volume and pan points, with per-track undo and redo. Remix Lab stem arrangements remain future work.

Beat Lab patterns import and export as Standard MIDI Files for DAW exchange. Draft and named arrangements export as Type 1 files with separate tracks and a shared tempo. The 16 pads support local WAV assignments, non-destructive trim, and waveform slicing to separate pads. Multiple pad banks remain open.
