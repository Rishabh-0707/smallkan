# smallkan — AI-Powered DJ & Live Music Production Workstation

## 1. Role and objective

Act as a principal software architect, senior full-stack engineer, real-time audio engineer, digital signal processing engineer, AI/ML engineer, professional DJ consultant and product designer.

We are building a serious, scalable, production-oriented desktop software application called **smallkan**.

smallkan is an AI-powered, hardware-optional DJ and live music production workstation designed to help absolute beginners learn DJing while providing experienced DJs with professional mixing, remixing, sampling, beat production and live performance tools.

The founder is a software developer with no prior DJing or music production experience. Therefore, the software must itself act as a teacher, creative assistant and professional musical instrument.

Our objective is not to replace DJs with AI. Our objective is to reduce the technical complexity and hardware dependency of DJing while increasing creative freedom.

**Product name:** smallkan

**Tagline:** Learn. Mix. Create. Perform.

**Product philosophy:** Your laptop. Your instrument. Your stage.

Take inspiration from the capabilities of Serato, rekordbox, Ableton Live, Maschine, FL Studio, Mixed In Key, DJ.Studio and Fred again..'s live sampling and improvisational performance style.

Do not copy their branding, proprietary assets or interfaces.

Build an original product.

---

# 2. Fundamental product principles

The following principles are non-negotiable:

1. Software-first: dedicated DJ hardware must not be mandatory.
2. AI-assisted: AI helps users make decisions rather than replacing creative control.
3. Beginner-friendly: users should not require prior musical knowledge.
4. Professional-grade ambition: advanced users must have detailed manual controls.
5. Offline-first: core audio playback, mixing, beat generation and practice must work without internet.
6. Real-time reliability: audio playback must never depend on a remote backend or LLM response.
7. Modular architecture: components must be independently maintainable and extensible.
8. Non-destructive editing: preserve original audio files.
9. Privacy-first: local music files remain local unless explicitly authorized.
10. Progressive complexity: beginner users should not be overwhelmed by advanced controls.
11. No mandatory paid APIs for core functionality.
12. All features described in this document must remain in the long-term product scope.
13. Do not implement fake functionality.
14. Do not generate fabricated music analysis results, AI recommendations or performance metrics.
15. Prefer a smaller functioning vertical slice over a large nonfunctional prototype.

---

# 3. Experience modes

Implement three independently switchable experience levels.

## 3.1 Basic — Learn & Mix

Designed for someone who has never used DJ software.

Features:

- Interactive onboarding.
- Simplified dual-deck interface.
- Beginner-friendly terminology.
- Contextual tooltips.
- Interactive music theory lessons.
- Automatic BPM detection.
- Automatic beat synchronization.
- Guided transitions.
- Simplified crossfader.
- Basic three-band EQ.
- Recommended next tracks.
- One-click effects.
- Preset beat patterns.
- Virtual drum pads.
- Guided remixing.
- AI DJ tutor.
- Practice exercises.
- Real-time mistake explanations.
- Built-in original practice music.

Every important control should explain what it does and why it matters.

## 3.2 Intermediate — Create & Remix

Designed for developing DJs.

Features:

- Manual beatmatching.
- Pitch and tempo controls.
- Hot cues.
- Manual beatgrid editing.
- Beat jump.
- Advanced looping.
- Custom drum patterns.
- Performance pads.
- Live sampling.
- Stem separation.
- Vocal chopping.
- Mashup creation.
- Smart effects.
- Genre bridging.
- Harmonic mixing.
- Custom transitions.
- Performance recording.
- Energy management.
- Optional AI assistance.
- Mobile controller.
- Custom keyboard shortcuts.

## 3.3 Advanced — Master & Perform

Designed for experienced DJs and live performing artists.

Features:

- Four or more decks.
- Advanced audio routing.
- Independent headphone cueing.
- Professional mixer controls.
- Dynamic beatgrids.
- High-quality time stretching.
- Advanced scratching.
- Slip mode.
- DVS and vinyl emulation.
- Live multitrack sequencing.
- Multitrack recording.
- Advanced synthesis.
- Custom automation.
- Advanced effects chains.
- Live performance scenes.
- Multiple controller support.
- MIDI/HID mapping.
- Personalized AI models.
- Audio-verified transition generation.
- Advanced mashups.
- Collaborative performances.
- Stage lighting and visual synchronization.
- Professional performance analytics.

All experience modes must share the same underlying application state and audio engine.

Changing experience modes must not interrupt playback.

Experience levels are interface complexity settings, not subscription restrictions.

---

# 4. AI automation modes

Experience level and AI automation level must be independently configurable.

Support:

- Manual: user controls everything.
- Learning: AI teaches and guides.
- Assisted: AI recommends actions.
- Semi-automatic: AI executes user-approved actions.
- Automix: automated track selection and transitions within configured limits.

Allow granular controls for:

- Beat synchronization.
- Track selection.
- Transition recommendations.
- Effects assistance.
- Beat generation.
- Loop recommendations.
- Performance warnings.
- Learning assistance.
- Remix assistance.

Users must always have a manual override.

---

# 5. Complete product feature ecosystem

## Module 01 — Mix Studio

Build a professional DJ mixing engine.

Features:

- Dual decks, expandable to four or more.
- Independent audio playback.
- Play, pause, stop and seek.
- Drag-and-drop track loading.
- Actual audio waveform visualization.
- Overview and scrolling waveforms.
- Beat markers.
- Downbeat markers.
- BPM detection.
- Musical key detection.
- Beatgrid visualization.
- Manual beatgrid correction.
- Automatic beatmatching.
- Manual beatmatching.
- Beat phase synchronization.
- Tempo adjustment.
- Pitch adjustment.
- Pitch-preserving key lock.
- Time stretching.
- Crossfader.
- Adjustable crossfader curves.
- Independent channel gain.
- Three-band EQ.
- Advanced filters.
- Audio level meters.
- Master volume.
- Hot cues.
- Multiple cue banks.
- Automatic and manual looping.
- Beat jump.
- Slip mode.
- Virtual jog wheels.
- Scratching.
- DVS.
- Independent headphone cueing.
- Master and cue audio buses.
- External mixer support.
- Smart transitions.
- Emergency loop and transition controls.

## Module 02 — Music Library

Build a scalable music management system.

Features:

- Import local MP3, WAV, FLAC and other supported files.
- Folder import.
- Drag-and-drop import.
- Audio metadata extraction.
- Album artwork.
- Track duration.
- BPM and musical key.
- Genre classification.
- Mood classification.
- Energy analysis.
- Vocal activity.
- Song structure.
- Audio quality indicators.
- Search, filtering and sorting.
- Playlists.
- Smart playlists.
- Favourites.
- Recently played songs.
- Duplicate detection using content hashes.
- Missing-file detection.
- Library organization.
- Audio similarity search.
- Natural language search.
- Sample library.
- Playlist import/export.
- Library migration.
- Large-library indexing.
- Persistent track analysis.

Design a provider abstraction supporting:

- LocalMusicProvider.
- OpenDatasetMusicProvider.
- SpotifyMusicProvider.
- YouTubeMusicProvider.
- BeatportMusicProvider.
- Future authorized streaming providers.

Distinguish metadata access, playback permission, analysis permission, remix permission and export permission.

Do not extract protected streaming audio, bypass DRM or download music through unauthorized mechanisms.

For the initial implementation, support local audio and original or appropriately licensed practice material.

Spotify and YouTube integrations should remain planned until their permitted API workflows and licensing requirements are evaluated.

## Module 03 — AI Copilot

Implement a context-aware musical assistant.

Capabilities:

- Next-track recommendations.
- Compatibility ranking.
- Harmonic mixing.
- Transition planning.
- Transition timing.
- Mix-in and mix-out recommendations.
- Audio-verified transition previews.
- Vocal overlap warnings.
- Bassline clash warnings.
- Phrase alignment.
- Genre bridging.
- Energy management.
- AI mix recovery.
- Automatic cue suggestions.
- Smart loop recommendations.
- AI beat generation.
- AI drop generation.
- Mashup recommendations.
- Song restructuring.
- Context-aware help.
- Natural language instructions.
- Optional voice commands.
- Personalized recommendations.
- Performance memory.
- Explainable recommendations.

The copilot must understand the current session context rather than operate as an unrelated chatbot.

## Module 04 — DJ Academy

Create a built-in interactive DJ learning platform.

Lessons:

- What a DJ actually does.
- Beats and rhythm.
- Bars and musical phrases.
- BPM.
- Musical keys.
- Song structure.
- Beatmatching.
- Beatgrids.
- Harmonic mixing.
- Crossfading.
- Gain and EQ.
- Filters and effects.
- Hot cues.
- Loops.
- Sampling.
- Drum programming.
- Finger drumming.
- Vocal chopping.
- Stem remixing.
- Build-ups and drops.
- Set preparation.
- Reading audience responses.
- Live performance.

Features:

- Interactive onboarding.
- Guided first mix.
- Control highlighting.
- Real-time explanations.
- Practical exercises.
- Metronome.
- Beat-counting exercises.
- Manual beatmatching challenges.
- Skill assessments.
- Learning progress.
- Adaptive difficulty.
- Practice history.
- Performance feedback.
- Gradual reduction of AI guidance.

Lessons must interact with the actual application controls and audio engine.

Teach users why a musical technique works, not just which button to press.

## Module 05 — Beat Lab

Build a live beat production engine inspired by finger drumming and electronic music performance workflows.

Features:

- 16 virtual performance pads.
- Multiple pad banks.
- Keyboard finger drumming.
- Touchscreen triggering.
- Mouse triggering.
- Optional MIDI triggering.
- Velocity support where available.
- Kick drums.
- Snares.
- Claps.
- Hi-hats.
- Shakers.
- Percussion.
- Dhol.
- Bass samples.
- Synth samples.
- Vocal samples.
- Risers.
- Impacts.
- Drum fills.
- Custom audio sample imports.
- Sample trimming.
  - A pad can use a local mono or stereo PCM or 32-bit float WAV, up to 10 seconds and 8 MiB. Start and end trim apply to pad and sequencer playback. The source WAV and assignment persist locally.
- Sample slicing.
  - Split an imported WAV at sample frames from its waveform or a numeric time, preview a slice, and assign it to a pad as an independent trim range.
- One-shot and looping modes.
- 16-step sequencer.
- 32 and 64-step expansion.
- Per-instrument volume.
- Mute and solo.
- Pattern switching.
- Pattern saving.
  - The local pattern library stores up to 24 named snapshots alongside the quick slot. A named snapshot can load immediately or start at its first step on the next bar of the running master clock. Pad recording disarms when the new pattern takes over.
- Pattern arrangement with up to four synchronized tracks, live volume, pan, mute and solo per track, optional looping, and live bar-aligned switching. Each track holds up to 24 entries of 1–16 bars and up to 64 volume and pan automation points. Each track saves Step or Linear ramp mode. Automation resets on each loop. The longest track determines the arrangement length. The local library holds up to 24 named arrangements with independent mixes and automation alongside the draft.
- Automation timeline with separate volume and pan curves for the selected track. Users can add and delete points in either lane, edit bars and values by dragging or with arrow keys, and save the arrangement. Occupied destinations stay intact. Per-track undo and redo cover point edits, including a completed drag as one edit, through editor controls and keyboard shortcuts.
- Master BPM synchronization.
- Quantization.
- Swing.
- Groove controls.
- Note repeat.
- Live beat recording.
- Overdubbing.
- Live looping.
- AI beat generation.
- MIDI import/export.
  - Beat Lab exchanges individual 4/4 drum patterns as Standard MIDI Files. Import quantizes supported channel 10 hits to the first four bars. Export writes one pass of the active pattern at the master tempo.
  - Beat Lab exports one pass of a draft or named arrangement as a Type 1 MIDI file with a shared tempo track and one named track per lane. Notes keep their placement, swing and microtiming on the common timeline.
- Drum synthesis.
- Custom basslines.
- Virtual musical keyboard.
- Scale lock.

Create original beat presets for:

- House.
- Techno.
- EDM.
- Hip-hop.
- Trap.
- Afro House.
- Drum and Bass.
- Punjabi fusion.
- Bollywood-inspired dance music.
- UK Garage.

The user must be able to create and play beats over a currently playing song.

Use original synthesized sounds or samples with appropriate redistribution rights.

## Module 06 — Remix Lab

Create a non-destructive remixing system.

Features:

- Vocal isolation.
- Instrumental isolation.
- Four-stem separation.
- Vocals, drums, bass and other instruments.
- Stem volume controls.
- Stem mute and solo.
- Vocal chopping.
- Automatic vocal slicing.
- Pitch-mapped samples.
- Time stretching.
- Pitch shifting.
- Replace original drums.
- Add custom rhythms.
- Add new basslines.
- Add melodic layers.
- Mashup discovery.
- Combine vocals and instrumentals.
- Genre transformation.
- Extend intros and outros.
- Shorten breakdowns.
- Song restructuring.
- Live remix mode.
- Original versus remix comparison.
- Editable remix projects.
- Multitrack arrangement.
- Authorized audio export.

Never represent simple EQ filtering as genuine AI stem separation.

## Module 07 — FX Studio

Implement audio effects and creative performance controls.

Features:

- Echo.
- Delay.
- Ping-pong delay.
- Reverb.
- High-pass filter.
- Low-pass filter.
- Resonance.
- Flanger.
- Phaser.
- Distortion.
- Saturation.
- Beat repeat.
- Stutter.
- Compression.
- Limiting.
- Effect dry/wet controls.
- Effect intensity.
- Effect chaining.
- Parallel processing.
- Virtual XY pad.
- Effect presets.
- Parameter automation.
- Custom effect routing.
- Future VST/AU support.

Implement smart performance macros that coordinate multiple parameters.

Macro examples:

- Smooth Mix.
- Bass Swap.
- Festival Drop.
- Build-up.
- Echo Out.
- Energy Boost.
- Vocal Focus.
- Genre Switch.
- Emergency Exit.

Macros should support configurable intensity, musical timing, preview, cancellation and manual override.

## Module 08 — Performance Studio

Features:

- DJ set planning.
- Event-based AI set generation.
- Track queue.
- Performance timer.
- Energy flow visualization.
- Recently played tracks.
- Duplicate-track prevention.
- Alternative musical paths.
- Emergency backup tracks.
- Live clip launching.
- Performance scene launching.
- Multilayer scenes.
- Live looping.
- Microphone recording.
- Live voice sampling.
- Audience song requests.
- QR-code request system.
- Intelligent request prioritization.
- Custom performance layouts.
- Fullscreen mode.
- Multiple display support.
- Local-network collaboration.
- Shared musical clock.
- Back-to-back DJ sessions.

Future crowd-motion estimation must be optional, privacy-preserving and treated as uncertain information.

Do not equate audio energy with actual audience enjoyment.

## Module 09 — Controller Hub

The software must work without a dedicated physical DJ controller.

Support:

- Laptop keyboard.
- Mouse.
- Trackpad.
- Touchscreen.
- Smartphone.
- Tablet.
- Optional MIDI controllers.
- Optional professional DJ equipment.

Features:

- Custom keyboard mappings.
- Virtual faders.
- Virtual knobs.
- Virtual jog wheels.
- Virtual performance pads.
- Virtual XY controls.
- Multiple keyboard performance layouts.
- Trackpad gestures.
- Smart macros.
- Mobile touchscreen controller.
- QR-code pairing.
- Local WebSocket communication.
- MIDI discovery.
- MIDI Learn.
- MIDI mapping.
- Multiple connected controllers.
- Future HID integration.
- Device disconnection recovery.

Build a unified command abstraction so every input device invokes the same application operations.

Mobile devices should send control commands, not stream the primary audio.

Independent master and headphone monitoring require appropriate audio output hardware.

## Module 10 — Recording Studio

Features:

- Master output recording.
- Recording pause and resume.
- Recording export.
- Automatic tracklists.
- Timestamped transitions.
- Multitrack recording.
- Independent deck recording.
- Separate beat and sample recording.
- Performance event logs.
- Session replay.
- Retrospective capture.
- Rolling recording buffer.
- AI highlight detection.
- Short-form content creation.
- Remix export.
- Editable project export.
- Audio-video capture.

Respect applicable music licensing and distribution rights.

## Module 11 — Visual Studio

Features:

- Audio-reactive visualizer.
- Frequency-reactive graphics.
- Beat-synchronized animations.
- Fullscreen visuals.
- Visual scenes.
- Video mixing.
- Custom stage backgrounds.
- Projection mapping.
- DMX lighting.
- Art-Net.
- OSC.
- AI visual recommendations.
- Stage lighting synchronization.

## Module 12 — Analytics Studio

Features:

- Session history.
- Beat alignment evaluation.
- Phrase alignment evaluation.
- Loudness consistency.
- Clipping analysis.
- Transition evaluation.
- Harmonic compatibility analysis.
- Set energy visualization.
- Frequently played tracks.
- Saved successful transitions.
- Personalized feedback.
- Learning progress.
- Skill tracking.
- Practice history.
- Performance replay.
- AI coaching.

Separate objectively measurable technical properties from subjective artistic quality.

## Module 13 — Performance Guardian

Features:

- Offline playback.
- Automatic project saving.
- Session recovery.
- Crash recovery.
- Safe gain staging.
- Clipping protection.
- Audio dropout detection.
- CPU and memory monitoring.
- Background processing throttling.
- Missing-file warnings.
- Emergency loops.
- Backup track queues.
- Safe transition recovery.
- AI bypass switch.
- Performance lock.
- Undo and redo where applicable.
- Non-destructive editing.
- Audio device diagnostics.
- Pre-performance checks.
- Controller disconnection recovery.
- Network failure handling.
- Graceful degradation.

The audio engine must remain functional if AI, networking or cloud services fail.

---

# 6. Technology stack

Use a modular, local-first hybrid architecture.

## 6.1 Initial application stack

- Electron for the cross-platform desktop application.
- React for interactive UI components.
- TypeScript with strict typing.
- Vite for frontend development and builds.
- Tailwind CSS or a maintainable equivalent.
- Zustand for application state management.
- Canvas for high-performance waveform rendering.
- Lucide icons.
- Web Audio API for the initial audio engine.
- AudioWorklet for appropriate custom audio processing.
- SQLite for local persistence.
- SQLite FTS5 for music library search.
- Python for background audio analysis.
- NumPy and SciPy for signal processing.
- Librosa for initial music analysis.
- Vitest for TypeScript unit tests.
- Playwright for appropriate integration tests.
- pytest for Python tests.

Use currently compatible stable dependency versions. Verify compatibility with the target Electron and Python environments.

## 6.2 Professional audio architecture

Prepare for a future native implementation using:

- C++20.
- JUCE, subject to licensing review.
- Native audio device management.
- Native MIDI integration.
- Lock-free or otherwise real-time-safe bounded command queues.
- Preallocated audio buffers.
- Native DSP.
- Native audio routing.
- High-quality time stretching.
- Independent native audio processing.

Do not implement the entire native engine before the prototype works.

Create an engine abstraction that supports both WebAudioEngine and future NativeAudioEngine implementations.

Treat the native migration as a planned engineering milestone with compatibility tests, not a simple drop-in replacement.

## 6.3 AI stack

- Python.
- NumPy.
- SciPy.
- Librosa.
- Scikit-learn.
- PyTorch.
- ONNX Runtime.
- Optional FAISS for larger vector indexes.
- Evaluated stem separation models such as Demucs.
- Evaluated music classification and embedding models.
- Optional local speech recognition.
- Optional LLM provider abstraction.

Start with signal processing and deterministic heuristics.

Do not require model training or external AI API keys for the initial implementation.

## 6.4 Future scalable backend

Use:

- Java.
- Spring Boot.
- Spring Security.
- OAuth/OIDC.
- PostgreSQL.
- pgvector when vector search is required.
- Redis when distributed caching is needed.
- REST APIs.
- WebSocket.
- Docker.
- AWS ECS or equivalent managed containers.
- Amazon S3 for authorized cloud assets.
- Amazon SQS for background jobs.
- AWS RDS.
- CloudFront where appropriate.
- OpenTelemetry.
- Prometheus.
- Grafana.
- GitHub Actions.
- Terraform when infrastructure becomes necessary.

Spring Boot is responsible for application-level cloud services, not real-time audio processing.

Do not create unnecessary cloud infrastructure in the initial implementation.

Use PostgreSQL as the proposed primary cloud database. Do not introduce MongoDB unless a concrete workload justifies it.

## 6.5 Mobile controller

- React-based PWA.
- Local WebSocket communication.
- Authenticated device pairing.
- QR-code connection.
- Responsive touch controls.
- Configurable performance layouts.

Mobile controller disconnection must not interrupt local audio.

---

# 7. High-level system architecture

Design the system around two major environments.

## Local machine

User input:

- Keyboard.
- Mouse.
- Touchscreen.
- Mobile controller.
- MIDI/HID.
- AI-approved actions.

These inputs communicate with:

Unified Command Engine

The command engine communicates with:

- Audio Engine.
- Mixer Engine.
- Beat Engine.
- Effects Engine.
- Remix Engine.
- Music Library Engine.
- AI Orchestrator.
- Learning Engine.
- Recording Engine.
- Controller Engine.
- Performance Engine.
- Visual Engine.

Local infrastructure:

- SQLite.
- Local filesystem.
- Waveform cache.
- Audio feature cache.
- Stem cache.
- Background worker queue.
- Session persistence.
- Secure IPC.

## Optional cloud infrastructure

Desktop clients communicate with:

Load Balancer / API Gateway

Then:

Stateless Spring Boot application replicas

Supporting systems:

- PostgreSQL.
- Redis.
- S3.
- SQS.
- CPU inference workers.
- GPU inference workers.
- Monitoring infrastructure.

The local audio engine must not depend on the cloud infrastructure.

Initial architecture: modular monolith.

Future architecture: selectively extract services when independent scaling or operational requirements justify it.

Avoid premature microservices, Kubernetes and Kafka.

---

# 8. Real-time audio system design

This is the most critical engineering requirement.

## 8.1 Audio signal flow

Deck A:

Audio source → Channel gain → EQ → Filter → Effects → Channel fader → Crossfader

Deck B:

Audio source → Channel gain → EQ → Filter → Effects → Channel fader → Crossfader

Beat Lab:

Sampler and sequencer → Individual instrument gains → Production mixer → Effects

All applicable channels route into:

Master mixer → Master effects → Limiter → Master volume → Output device

Provide a separate pre-fader cue bus for headphone monitoring where supported.

Recording taps must capture the appropriate selected audio bus.

## 8.2 Master musical clock

Implement a shared musical transport.

The clock must manage:

- Master tempo.
- Beat position.
- Bar position.
- Musical phase.
- Quantization.
- Loop scheduling.
- Sequencer timing.
- Scheduled transitions.
- Tempo changes.
- Scene launching.

For 4/4 timing:

Seconds per beat = 60 / BPM

Seconds per bar = 240 / BPM

Do not use ordinary JavaScript timers as the authoritative musical clock.

Use the AudioContext timeline and appropriate look-ahead scheduling in the prototype.

Use native sample-based scheduling in the future native engine.

Distinguish tempo synchronization from beat phase synchronization.

Two tracks having the same BPM does not guarantee their beats are aligned.

## 8.3 Audio engine interface

Design a typed interface similar to:

```typescript
interface AudioEngine {
  initialize(config: AudioConfig): Promise<void>;

  loadTrack(
    deckId: DeckId,
    track: AudioTrack
  ): Promise<void>;

  unloadTrack(deckId: DeckId): void;

  play(deckId: DeckId): void;
  pause(deckId: DeckId): void;
  seek(deckId: DeckId, seconds: number): void;

  setTempo(deckId: DeckId, bpm: number): void;
  setPitch(deckId: DeckId, semitones: number): void;

  setGain(deckId: DeckId, gain: number): void;
  setVolume(deckId: DeckId, volume: number): void;

  setEQ(
    deckId: DeckId,
    band: "LOW" | "MID" | "HIGH",
    value: number
  ): void;

  setCrossfader(position: number): void;

  setLoop(deckId: DeckId, loop: LoopConfig): void;
  clearLoop(deckId: DeckId): void;

  triggerSample(command: SampleCommand): void;

  schedule(command: ScheduledAudioCommand): void;

  getState(): AudioEngineState;

  subscribe(
    listener: AudioEngineListener
  ): () => void;

  dispose(): void;
}
```

Adapt the interface as needed, but keep UI components independent of concrete audio implementation details.

The audio engine must own authoritative playback positions and timing.

The UI state store is not the authoritative musical clock.

## 8.4 Real-time constraints

Never perform the following inside a real-time audio callback:

- Database queries.
- Network requests.
- LLM inference.
- File decoding.
- Heavy model inference.
- Blocking locks.
- Unbounded memory allocation.
- Expensive logging.
- Arbitrary UI state updates.

Use parameter smoothing to prevent clicks.

Ensure audio resources are properly disposed.

Handle rapid play/pause/seek operations correctly.

Prevent asynchronous track loading races.

Do not recreate the entire audio graph on every React render.

Do not claim professional latency until measured.

---

# 9. Event-driven command architecture

All control sources should produce typed, validated commands.

Example:

```typescript
type CommandSource =
  | "KEYBOARD"
  | "MOUSE"
  | "TOUCH"
  | "MOBILE"
  | "MIDI"
  | "AI"
  | "SYSTEM";

interface CommandEnvelope<T> {
  id: string;
  source: CommandSource;
  type: string;
  target: string;
  timestamp: number;
  payload: T;
}
```

Example command:

```json
{
  "id": "cmd_001",
  "source": "KEYBOARD",
  "type": "TRIGGER_SAMPLE",
  "target": "BEAT_DECK",
  "payload": {
    "sampleId": "kick_001",
    "velocity": 0.85,
    "quantization": "1/16"
  }
}
```

Command lifecycle:

1. Receive.
2. Validate.
3. Authorize.
4. Resolve target.
5. Schedule or execute.
6. Emit execution result.
7. Publish relevant application events.

Events may be consumed by:

- UI.
- Recording engine.
- Learning engine.
- Analytics engine.
- Session persistence.
- Personalization engine.

Keep the real-time audio command path separate from general application event processing.

Do not use remote message queues for live audio commands.

Apply suitable design patterns:

- Command.
- Observer.
- Strategy.
- Adapter.
- State.
- Factory.
- Facade.
- Repository.
- Dependency Injection.
- Producer-Consumer.

Do not force unnecessary abstractions.

---

# 10. AI system architecture

Do not train an entire AI model from scratch initially.

Build a hybrid intelligence system containing four categories:

1. Algorithmic intelligence and DSP.
2. Pretrained model inference.
3. Structured generative intelligence.
4. Future personalized machine learning.

## 10.1 Audio analysis pipeline

When a user imports a track:

1. Validate format and accessibility.
2. Assign a unique track ID.
3. Calculate a content hash.
4. Extract metadata.
5. Decode audio for analysis.
6. Generate waveform data.
7. Estimate BPM.
8. Detect beat positions.
9. Estimate musical key.
10. Estimate loudness.
11. Estimate energy.
12. Detect vocal activity where supported.
13. Estimate song sections where supported.
14. Generate embeddings when supported.
15. Persist analysis results.
16. Update the recommendation index.

Run analysis asynchronously.

Analysis job states:

- PENDING.
- RUNNING.
- COMPLETED.
- FAILED.
- CANCELLED.

Support caching, cancellation and retry.

Store analysis version and algorithm/model provenance.

Represent unsupported features as unavailable rather than fabricated values.

Track analysis confidence and allow manual corrections.

If Python dependencies are unavailable, the desktop application must still support playback and manual mixing.

## 10.2 Audio analysis service

Create a modular Python analysis worker.

Suggested modules:

```text
music_analysis/
    decoder.py
    bpm_detector.py
    beat_tracker.py
    key_detector.py
    loudness_analyzer.py
    energy_analyzer.py
    structure_detector.py
    vocal_detector.py
    embedding_extractor.py
    waveform_generator.py
    analysis_pipeline.py
    model_registry.py
```

For initial BPM detection, use an evaluated Librosa beat-tracking pipeline or a tested equivalent.

Validate against synthesized practice tracks with known BPM.

For musical key detection, start with chroma features and key-profile matching or an evaluated equivalent.

Store confidence and do not present estimates as guaranteed facts.

Python analysis runs in a background process.

Use a typed local IPC protocol, such as JSON messages over a managed subprocess, or a restricted loopback service where appropriate.

Do not expose an unauthenticated analysis server to the local network.

## 10.3 Recommendation engine

Initially use deterministic weighted ranking.

Proposed compatibility score:

Score = 0.25 × BPM compatibility
+ 0.20 × Key compatibility
+ 0.20 × Energy compatibility
+ 0.15 × Phrase compatibility
+ 0.10 × Vocal compatibility
+ 0.10 × User preference compatibility

These weights are experimental and must be configurable.

If some features are unavailable, renormalize the available weights and report lower analysis coverage.

Do not fabricate missing features.

Recommendation flow:

1. Retrieve current track context.
2. Retrieve available library candidates.
3. Exclude missing or unauthorized audio.
4. Apply user-selected constraints.
5. Generate candidate scores.
6. Rank candidates.
7. Return the top results.
8. Explain each recommendation.

Support recommendations based on:

- Similar vibe.
- Higher energy.
- Lower energy.
- Compatible tempo.
- Harmonic compatibility.
- Target genre.
- Previously successful combinations.

Do not present heuristic compatibility scores as probabilities of success.

## 10.4 Transition intelligence

Create a transition planning engine.

Inputs:

- Outgoing track.
- Incoming track.
- Current playback position.
- Beatgrid.
- BPM.
- Musical key.
- Phrase information.
- Vocal activity.
- Available effects.
- DJ experience level.
- Desired energy direction.

Output:

- Suggested mix-in position.
- Suggested mix-out position.
- Transition duration.
- Tempo adjustment.
- Recommended technique.
- EQ automation.
- Effects plan.
- Potential risks.
- Confidence and feature availability.

Support techniques:

- Basic crossfade.
- EQ blend.
- Bass swap.
- Filter transition.
- Echo out.
- Loop-based transition.
- Intentional cut.
- Percussion bridge.
- Half-time/double-time transitions.
- Vocal-to-instrumental transition.

Initial implementation may support a limited subset.

Future implementation should render candidate transition previews offline and evaluate timing, loudness, potential vocal overlap and spectral clashes.

Human listening tests remain necessary.

## 10.5 Genre bridge engine

Represent tracks as a sparse weighted graph.

Nodes represent tracks.

Edges represent feasible transitions.

Edge costs represent estimated transition difficulty.

Use Dijkstra's algorithm, constrained beam search or another suitable pathfinding algorithm.

Example:

Punjabi track → Punjabi house remix → Bollywood dance remix → EDM track.

Constraints:

- Avoid unnecessary repetitions.
- Respect tempo-change limits.
- Respect user preferences.
- Respect event restrictions.
- Prefer locally available audio.
- Limit bridge length.

Do not build a dense graph of all possible song pairs.

Generate neighbours using indexed musical features and evaluate edge costs when necessary.

## 10.6 AI beat generation

Do not initially generate raw music audio using expensive neural models.

Generate structured rhythmic patterns instead.

Inputs:

- Genre.
- BPM.
- Intensity.
- Number of bars.
- Available samples.
- Swing.
- Existing rhythm density where known.
- User preferences.

Example output:

```json
{
  "genre": "HOUSE",
  "bpm": 124,
  "steps": 16,
  "bars": 1,
  "instruments": {
    "kick": [0, 4, 8, 12],
    "snare": [4, 12],
    "hi_hat": [2, 6, 10, 14],
    "percussion": [3, 7, 11, 15]
  }
}
```

Extend the pattern format to support velocity, probability, swing, microtiming and multiple bars.

Use deterministic seeded generation for reproducibility.

The audio engine must schedule the pattern using the shared musical clock.

Allow users to edit every generated step.

Future models may learn context-aware rhythm generation.

## 10.7 Pretrained model integration

Create a model provider abstraction for:

- Stem separation.
- Music genre classification.
- Mood classification.
- Vocal detection.
- Audio embeddings.
- Speech recognition.

Evaluate available models for:

- Accuracy.
- Inference speed.
- RAM usage.
- CPU/GPU compatibility.
- macOS compatibility.
- Commercial usage rights.
- Redistribution rights.
- Model maintenance status.

Stem separation should initially run offline as a background task.

Cache generated stems.

Do not require heavy model downloads during normal initial installation.

Expose optional model installation through an explicit model manager.

## 10.8 Conversational copilot

Implement a local rule-based command interpreter initially.

Support commands such as:

- Teach me how to mix these tracks.
- Find a compatible next song.
- Add a house beat.
- Increase energy.
- Explain this control.
- Prepare a smooth transition.
- Create a four-bar drum loop.
- Show my mixing mistakes.

Add a provider abstraction for future optional LLMs:

- Local model provider.
- OpenAI-compatible provider.
- Other supported external providers.

The LLM must interpret natural language and call validated tools.

It must not directly manipulate the audio graph.

Example structured plan:

```json
{
  "actions": [
    {
      "type": "GENERATE_BEAT",
      "genre": "HOUSE",
      "intensity": 0.8
    },
    {
      "type": "PREPARE_BUILDUP",
      "durationBars": 8
    }
  ],
  "requiresPreview": true,
  "requiresApproval": true
}
```

Validate every action and permission.

Protect against malicious instructions embedded in filenames, metadata or retrieved content.

Reject unauthorized filesystem and system actions.

Core intelligence must remain available without paid API access.

## 10.9 Personalization and future model training

Prepare consent-based feedback collection.

Collect useful signals:

- Accepted recommendations.
- Rejected recommendations.
- Modified transitions.
- Saved beat patterns.
- Explicit user ratings.
- Preferred genres.
- Preferred BPM ranges.
- Preferred transition techniques.
- Practice progress.

Keep these records local by default.

Do not automatically upload music or personal performance history.

Future models may include:

- Logistic regression.
- Gradient boosted ranking.
- Learning-to-rank.
- Audio-aware recommendation models.
- Context-aware beat generation.

Do not train models until sufficient rights-cleared and validated data exists.

Create a future evaluation pipeline using DJ-labelled transitions, independent test sets and listening tests.

Our long-term proprietary AI engines are:

- smallkan Transition AI.
- smallkan Creative AI.
- smallkan Personal AI.

---

# 11. Database and persistence architecture

Use SQLite as the local database.

Suggested entities:

- Track.
- TrackSource.
- TrackAnalysis.
- AudioEmbedding.
- TrackCue.
- BeatGrid.
- Playlist.
- PlaylistTrack.
- Sample.
- SamplePack.
- BeatPattern.
- RemixProject.
- StemAsset.
- EffectPreset.
- PerformanceScene.
- Session.
- SessionTrack.
- Transition.
- PerformanceEvent.
- Recording.
- Lesson.
- LessonProgress.
- UserPreference.
- ControllerMapping.
- RecommendationFeedback.
- AnalysisJob.
- ModelRegistry.
- ApplicationSettings.
- SyncOutbox.

Example track record:

```json
{
  "id": "track_001",
  "contentHash": "sha256-example",
  "title": "Original Practice Track",
  "source": "LOCAL",
  "durationMs": 180000,
  "analysis": {
    "bpm": 124,
    "musicalKey": null,
    "energy": 0.72,
    "confidence": 0.87,
    "analysisVersion": "1.0"
  },
  "permissions": {
    "playbackAllowed": true,
    "analysisAllowed": true,
    "remixAllowed": true,
    "exportAllowed": true
  }
}
```

This is an illustrative schema, not analysis data to seed as actual results.

Use appropriate:

- Foreign keys.
- Transactions.
- Schema migrations.
- Unique constraints.
- Content hash indexes.
- BPM indexes.
- Search indexes.
- Analysis status indexes.
- Playlist ordering.
- Version fields.

Store large audio files and waveforms on the filesystem.

Store metadata, references and compact features in SQLite.

Use SQLite WAL mode where appropriate and serialize database writes through a suitable persistence layer.

Support automatic project snapshots and session recovery.

For future cloud synchronization:

- PostgreSQL.
- Device-specific sync state.
- Transactional outbox.
- Idempotent synchronization.
- Record versions.
- Conflict resolution.
- Tombstones for deleted records.
- Retry with exponential backoff.

Do not upload local audio by default.

---

# 12. Scalability architecture

Scalability has two independent dimensions.

## Local scalability

Support increasingly complex workloads:

- Large music libraries.
- Multiple decks.
- Many simultaneous samples.
- Advanced effects.
- Long performance sessions.
- Cached stem playback.
- Background audio analysis.

Use:

- Virtualized library tables.
- Lazy loading.
- Bounded background concurrency.
- LRU caches where appropriate.
- Incremental library indexing.
- Multiresolution waveform caches.
- Streaming or chunked decoding for large audio files when available.
- Background analysis throttling.
- Resource limits.
- Explicit cancellation.
- Efficient rendering.

Do not decode an entire large library into RAM.

Estimate memory usage and set sensible limits.

## Cloud scalability

Start with a stateless Spring Boot modular monolith.

When usage increases:

- Add replicas behind a load balancer.
- Introduce Redis caching where measured.
- Use SQS for asynchronous jobs.
- Scale CPU and GPU workers independently.
- Use PostgreSQL indexes and connection pooling.
- Introduce read replicas when justified.
- Use S3 for authorized large assets.
- Batch permitted telemetry.
- Apply rate limits.
- Use idempotency keys.
- Add observability.

Handle duplicate queue deliveries safely.

Use retries with bounded exponential backoff and dead-letter queues.

No cloud request should be required to execute a local play, pause, crossfade, EQ adjustment or sample-triggering operation.

## Proposed engineering targets

These are targets requiring validation:

- Local music library: 100,000 indexed tracks.
- Cached recommendation latency: under 300 ms on representative hardware.
- UI target: approximately 60 FPS where practical.
- Native audio latency: under 10 ms on suitable configurations.
- Reliable multi-hour playback.
- Offline core operation.
- Cloud availability target: 99.9% once cloud services launch.

Do not claim any target has been achieved without benchmark results.

---

# 13. Concurrency and resource management

Separate these workloads:

- Real-time audio processing.
- UI rendering.
- Audio decoding.
- Music analysis.
- Model inference.
- Database persistence.
- File recording.
- Cloud synchronization.
- Mobile controller communication.

Audio must have priority over background analysis.

If resources become constrained:

1. Reduce unnecessary UI updates.
2. Pause or throttle heavy analysis jobs.
3. Defer optional AI inference.
4. Preserve music playback.
5. Notify the user appropriately.

Track relevant CPU, memory and processing metrics.

Ensure recording data is passed to a non-real-time writer using bounded buffering.

Do not allow unbounded queues or unlimited concurrent model jobs.

---

# 14. Security architecture

Electron security:

- Context isolation enabled.
- Renderer sandboxing where compatible.
- Node integration disabled in the renderer.
- Narrow preload bridge.
- Strict IPC allowlist.
- Input validation.
- Content Security Policy.
- Restricted filesystem access.
- Safe handling of imported metadata.
- No arbitrary command execution.

Cloud security:

- OAuth/OIDC.
- Secure token storage.
- HTTPS.
- Authorization checks.
- Rate limiting.
- Tenant isolation.
- Input validation.
- Secret management.
- Auditable sensitive actions.

Mobile controller security:

- Short-lived pairing credentials.
- Explicit user approval.
- Authenticated WebSocket sessions.
- Input validation.
- Device revocation.
- Replay protection where appropriate.
- No unrestricted access to the local filesystem.

AI security:

- Typed and validated tool calls.
- Explicit permissions.
- Manual override.
- Preview before sensitive audio changes.
- No arbitrary system commands.
- No unapproved file uploads.

---

# 15. User interface and design language

Create a premium professional DJ workstation, not a generic administrative dashboard.

## Branding

Name: smallkan

Use a modern, minimal wordmark.

Suggested visual identity:

- Background: #0C0D10
- Main surface: #15171C
- Elevated surface: #1D2027
- Primary accent: #C5FF54
- Secondary accent: #9F8CFF
- Deck A: #5E91FF
- Deck B: #42D9B0
- Primary text: #F2F3F5
- Secondary text: #9298A6
- Warning: #FFB454
- Error: #FF626F

Use professional typography, clear spacing, subtle borders and meaningful visual feedback.

Avoid excessive gradients, decorative cards and unnecessary animations.

The interface should feel like a musical instrument.

## Main layout

Top toolbar:

- smallkan branding.
- Experience mode selector.
- Workspace selector.
- Master BPM.
- Audio engine status.
- Output device selection.
- Recording indicator.
- AI assistance mode.
- Settings.

Left navigation:

- Mix Studio.
- Music Library.
- Beat Lab.
- Remix Lab.
- FX Studio.
- DJ Academy.
- Performance Studio.
- Controller Hub.
- Recording Studio.
- Visual Studio.
- Analytics Studio.
- Performance Guardian.

Central workspace:

- Two DJ decks.
- Actual scrolling waveforms.
- Beat markers.
- BPM and key.
- Playback controls.
- Hot cues.
- Loop controls.
- Mixer.
- EQ controls.
- Crossfader.
- Performance pads.
- Audio level meters.

Right panel:

- AI Copilot.
- Next-track recommendations.
- Transition recommendations.
- Contextual guidance.
- Beginner explanations.
- Performance warnings.

Bottom panel:

- Music library.
- Search.
- Playlists.
- Track metadata.
- Upcoming tracks.
- Expandable sequencer.

Support collapsible panels and progressive feature disclosure.

## Basic interface

Show only important controls initially.

Include a prominent interactive learning panel.

Explain terminology in simple language.

## Intermediate interface

Expose:

- Detailed EQ.
- Hot cues.
- Looping.
- Effects.
- Pads.
- Beat sequencer.
- Remix controls.

## Advanced interface

Expose:

- Advanced routing.
- Multiple decks.
- Detailed parameter controls.
- Automation.
- Performance scenes.
- Controller configuration.
- Multitrack tools.

The user may customize the interface regardless of selected experience level.

---

# 16. Keyboard-first performance design

The application must be fully usable with a laptop keyboard and mouse.

Implement:

- Configurable keyboard mappings.
- Separate mixing and finger-drumming layouts.
- Shortcut discovery.
- Key conflict detection.
- Shortcut editing.
- Performance lock.
- Input focus handling.
- Protection against repeated accidental commands.

Example finger-drumming mapping:

```text
1  2  3  4
Q  W  E  R
A  S  D  F
Z  X  C  V
```

These 16 keys map to performance pads.

Support keyboard-triggered deck playback, cues, synchronization, loops, effects and macros.

Do not trigger performance shortcuts while users are typing in text inputs unless explicitly configured.

---

# 17. Repository architecture

Create a maintainable monorepo.

Suggested mature repository structure:

```text
smallkan/
├── apps/
│   ├── desktop/
│   │   ├── main/
│   │   ├── preload/
│   │   └── renderer/
│   └── mobile-controller/
│
├── packages/
│   ├── audio-engine/
│   ├── mixer-engine/
│   ├── beat-engine/
│   ├── effects-engine/
│   ├── remix-engine/
│   ├── command-engine/
│   ├── controller-engine/
│   ├── music-library/
│   ├── music-providers/
│   ├── recommendation-engine/
│   ├── transition-engine/
│   ├── ai-orchestrator/
│   ├── learning-engine/
│   ├── recording-engine/
│   ├── performance-engine/
│   ├── persistence/
│   ├── shared-types/
│   └── ui-components/
│
├── native/
│   └── audio-core/
│
├── services/
│   ├── music-analysis/
│   ├── ai-inference/
│   └── backend/
│
├── infrastructure/
│   ├── docker/
│   ├── terraform/
│   └── monitoring/
│
├── assets/
│   ├── samples/
│   ├── practice-tracks/
│   └── presets/
│
├── docs/
│   ├── PRODUCT_REQUIREMENTS.md
│   ├── FEATURE_MATRIX.md
│   ├── SYSTEM_DESIGN.md
│   ├── AUDIO_ENGINE.md
│   ├── AI_ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── SECURITY.md
│   ├── ROADMAP.md
│   └── DEVELOPMENT_GUIDE.md
│
├── tests/
├── .github/workflows/
├── AGENTS.md
├── README.md
└── package.json
```

Do not create dozens of empty packages merely to imitate the intended architecture.

Create actual modules when they are implemented.

Keep package boundaries clear so future extraction is possible.

---

# 18. Initial implementation — mandatory working vertical slice

All previously described features remain in the master roadmap.

For the initial development execution, implement the following.

## Phase 0 — Foundation

- Inspect the repository and existing code.
- Identify existing functionality.
- Preserve useful implementations.
- Establish the project architecture.
- Initialize Electron, React, TypeScript and Vite if necessary.
- Set up testing, linting and formatting.
- Create documentation.
- Create a complete feature matrix.
- Record important architectural decisions.

## Phase 1 — Functional audio workstation

Implement:

- Real local audio import.
- Music library.
- Two independent decks.
- Independent play and pause.
- Seek.
- Actual waveforms.
- Accurate playback progress.
- Deck volume controls.
- Master volume.
- Crossfader.
- Three-band EQ.
- High-pass and low-pass filters.
- Basic tempo adjustment.
- Audio meters.
- Gain staging.
- Basic limiting.
- Hot cues.
- Loop playback.
- Keyboard controls.

Every implemented audio control must produce an actual audible effect.

If tempo adjustment changes pitch, explicitly explain this limitation until key lock is implemented.

## Phase 2 — Music analysis

Implement:

- Metadata extraction.
- Duration detection.
- Waveform generation.
- BPM estimation.
- Beat positions.
- Musical key estimation.
- Analysis job state.
- Cached results.
- Manual BPM and key correction.
- Background processing.

Use known synthetic practice tracks to validate BPM and key estimates.

Support manual operation while analysis is unavailable or incomplete.

## Phase 3 — Beat Lab

Implement:

- 16 functioning drum pads.
- Original synthesized drum samples.
- Keyboard triggering.
- Working 16-step sequencer.
- Multiple instrument tracks.
- BPM adjustment.
- Shared master clock.
- Pattern editing.
- Instrument volume.
- Mute and solo.
- Genre-based presets.
- Pattern saving and loading.
- Rule-based beat generation.
- Playback over either deck.

The user must hear the actual beat patterns.

## Phase 4 — Initial AI intelligence

Implement:

- Track compatibility ranking.
- BPM-based recommendations.
- Key compatibility when available.
- Explainable recommendations.
- Basic transition planning.
- Genre-based beat generation.
- Contextual local copilot.
- Structured AI actions.
- User approval for assisted transitions.
- Basic recommendation feedback.

Clearly distinguish rule-based intelligence from trained model inference.

## Phase 5 — DJ Academy

Implement interactive lessons:

1. Understanding beats.
2. Understanding BPM.
3. Understanding the two decks.
4. Playing your first song.
5. Loading the second song.
6. Beat synchronization.
7. Using the crossfader.
8. Understanding EQ.
9. Creating your first drum pattern.
10. Adding beats over a song.
11. Completing your first guided mix.

Use original synthesized practice tracks.

Create practice tracks with known tempo and compatible musical structures.

Lessons must use actual audio controls.

## Phase 6 — Effects and reliability

Implement where feasible:

- Echo/delay.
- Reverb.
- Simple build-up macro.
- Smooth-transition macro.
- Session saving.
- User settings.
- Pattern persistence.
- Master recording.
- Offline operation.
- Graceful error handling.

Document any incomplete features honestly.

---

# 19. Long-term roadmap

After the initial vertical slice, continue toward:

## Milestone A — Advanced music intelligence

- Improved beatgrids.
- Downbeat detection.
- Phrase detection.
- Reliable key detection.
- Vocal activity detection.
- Genre classification.
- Audio embeddings.
- Improved recommendations.
- Transition previews.
- Genre bridge engine.

## Milestone B — AI Creative Production

- Pretrained stem separation.
- Vocal chopping.
- Mashups.
- Live remixing.
- Advanced rhythm generation.
- Bassline generation.
- Smart sound layering.
- AI Drop Designer.
- Scene launching.

## Milestone C — Professional Audio

- C++ native engine.
- Audio routing.
- Independent headphone output.
- Key lock.
- High-quality time stretching.
- Multiple decks.
- MIDI Learn.
- Advanced scratching.
- Native effects.
- Performance reliability benchmarks.

## Milestone D — Hardware-independent expansion

- Mobile controller.
- Tablet controller.
- QR pairing.
- Touch controls.
- Advanced keyboard mapping.
- Custom macro editor.
- Optional professional hardware support.

## Milestone E — Cloud and personalization

- Spring Boot backend.
- User accounts.
- PostgreSQL.
- Cloud synchronization.
- Optional cloud backups.
- Consent-based feedback.
- Personalized models.
- Optional LLM providers.
- Asynchronous AI jobs.

## Milestone F — Complete professional ecosystem

- Multitrack recording.
- Retrospective capture.
- Performance replay.
- Collaborative performances.
- Audience requests.
- Visuals.
- Lighting.
- Plugin support.
- Authorized streaming integrations.
- Advanced analytics.

Preserve all master requirements.

Do not silently remove future features.

---

# 20. Testing strategy

Create automated tests throughout development.

## Audio engine tests

- Crossfader gain calculations.
- Audio parameter bounds.
- Playback state transitions.
- Seek and resume behavior.
- Tempo calculations.
- Loop boundaries.
- Sample scheduling.
- Beat scheduling.
- Master clock calculations.
- Audio node disposal.
- Concurrent track loading.
- Resource cleanup.

Where possible, use OfflineAudioContext to render deterministic audio and verify output characteristics.

## AI and analysis tests

- BPM estimation on known synthetic audio.
- Key estimation on known musical material.
- Compatibility score calculations.
- Missing-feature handling.
- Candidate ranking.
- Beat pattern generation.
- Deterministic seeded output.
- Structured command validation.
- Recommendation explanations.
- Model failure handling.

## Application tests

- Import audio.
- Load tracks into both decks.
- Playback controls.
- Mode switching.
- Persistence.
- Keyboard shortcuts.
- Input focus handling.
- Interactive lessons.
- Pattern editing.
- Error states.
- Offline functionality.

## Performance tests

- Large-library rendering.
- Repeated play/pause/seek.
- Background analysis during playback.
- Multiple simultaneous samples.
- Memory usage.
- Long-running sessions.
- Mode switching during playback.
- Resource cleanup.

## Manual audio tests

- Hear music from Deck A.
- Hear music from Deck B.
- Hear both decks simultaneously.
- Hear crossfader changes.
- Hear EQ changes.
- Hear filters and effects.
- Hear drum pad sounds.
- Hear sequencer output.
- Hear a synchronized beat over music.
- Verify pause, resume and looping.
- Verify playback during interface mode switching.

Do not claim manual listening tests were performed if the execution environment does not provide audio monitoring.

Document such tests for the founder to perform locally.

---

# 21. Acceptance criteria for the initial draft

The initial version is successful when I can:

1. Launch smallkan on my computer.
2. Use it without external DJ hardware.
3. Switch between Basic, Intermediate and Advanced interfaces.
4. Load the built-in practice tracks.
5. Import my own authorized songs.
6. Load songs into Deck A and Deck B.
7. Play both songs independently.
8. See real waveforms.
9. Understand the detected BPM.
10. Adjust tempo.
11. Use a crossfader.
12. Adjust EQ and hear the difference.
13. Create loops and hot cues.
14. Receive meaningful song compatibility suggestions.
15. Receive a basic transition plan.
16. Play drum pads using my keyboard.
17. Create my own drum rhythm.
18. Generate an editable beat pattern.
19. Play the beat over a song.
20. Follow interactive DJ lessons.
21. Complete my first guided mix.
22. Continue using core features offline.
23. Save and restore supported settings and patterns.
24. See the implementation status of all planned features.

The most important product milestone is that someone with zero DJ experience can complete a real two-song mix and add their own beat using smallkan.

---

# 22. Documentation requirements

Create:

## PRODUCT_REQUIREMENTS.md

Complete product vision, target audiences, functional requirements, user journeys and product principles.

## FEATURE_MATRIX.md

Include every feature described in this prompt.

For each feature:

- Unique ID.
- Module.
- Description.
- Experience level.
- Priority.
- Dependencies.
- Acceptance criteria.
- Current implementation status.
- Known limitations.

Allowed statuses:

- IMPLEMENTED.
- PARTIAL.
- PLANNED.
- RESEARCH_REQUIRED.
- BLOCKED.

Do not mark features implemented unless they actually work.

## SYSTEM_DESIGN.md

Include:

- High-level architecture.
- Low-level architecture.
- Module boundaries.
- Audio signal flow.
- Local IPC.
- Command architecture.
- Background workers.
- Database architecture.
- Scalability.
- Cloud evolution.
- Failure handling.

Use Mermaid diagrams where useful.

## AUDIO_ENGINE.md

Explain:

- Digital audio fundamentals.
- Sample rates.
- Buffers.
- Latency.
- Audio graphs.
- Gain.
- EQ.
- Crossfading.
- Beat synchronization.
- Master clock.
- Scheduling.
- Current implementation limitations.

Write explanations understandable to a software developer new to audio engineering.

## AI_ARCHITECTURE.md

Explain:

- DSP versus machine learning.
- Initial heuristic intelligence.
- Audio feature extraction.
- Recommendation ranking.
- Transition planning.
- Structured beat generation.
- Pretrained model integration.
- Future custom training.
- LLM orchestration.
- Evaluation methodology.
- Licensing constraints.

## DATABASE_DESIGN.md

Include schema design, relationships, migrations, indexes, persistence and future synchronization.

## ROADMAP.md

Preserve all features and identify dependencies, implementation phases and future milestones.

## AGENTS.md

Document repository-specific engineering rules for future coding agents.

Include:

- Never fake audio functionality.
- Never remove requirements silently.
- Keep audio independent from UI and network.
- Update the feature matrix after every implementation.
- Run relevant tests.
- Preserve existing working functionality.
- Respect security and licensing constraints.

## README.md

Include:

- Project introduction.
- Architecture summary.
- Prerequisites.
- Exact installation commands.
- Exact startup commands.
- Python environment setup if applicable.
- Build instructions.
- Test instructions.
- Keyboard controls.
- Current functionality.
- Known limitations.
- Future roadmap.

---

# 23. Implementation rules for Codex

Before making changes:

1. Inspect the repository.
2. Read existing documentation and configuration.
3. Identify the available runtime environment.
4. Determine whether a functioning application already exists.
5. Produce a concise implementation plan.
6. Begin implementation immediately.

During implementation:

- Make reasonable engineering decisions autonomously.
- Avoid unnecessary clarification requests.
- Preserve existing useful code.
- Do not rewrite working modules without a reason.
- Use strict TypeScript.
- Prefer maintainable code.
- Add clear error handling.
- Use meaningful component and module names.
- Avoid excessive abstractions.
- Avoid unnecessary dependencies.
- Review dependency and asset licenses.
- Keep paid services optional.
- Do not expose secrets.
- Avoid destructive filesystem operations.
- Do not alter unrelated repositories.
- Do not deploy cloud resources or incur paid service costs without authorization.

For unfinished modules:

- Clearly indicate that they are planned.
- Do not create buttons that pretend to perform advanced audio operations.
- Avoid fake analytics, fake waveforms and fabricated AI responses.
- Provide a useful planned-feature explanation.

If the full initial scope cannot be completed in one execution:

- Complete the most valuable working vertical slice.
- Leave the repository in a runnable state.
- Preserve all remaining requirements.
- Update the feature matrix.
- Provide precise next steps.

Do not stop after generating the system design or implementation plan.

Build the software.

---

# 24. Completion requirements

At the end of the implementation, provide:

1. Summary of completed functionality.
2. Repository structure.
3. Architecture decisions and their reasons.
4. Files created or modified.
5. Exact commands to install dependencies.
6. Exact commands to launch smallkan.
7. Exact commands to run tests.
8. Actual test and build results.
9. Features that require manual audio verification.
10. Known limitations.
11. Security and licensing considerations.
12. Remaining roadmap items.
13. Recommended next development milestone.

The completed application must be runnable.

Our first priority is functional audio playback and mixing. Our second priority is learning. Our third priority is creative beat production and AI intelligence.

The final product vision includes every module and feature described above.

Build smallkan as a scalable, extensible, hardware-optional AI DJ workstation that enables beginners to learn and professionals to create.

Start by inspecting the repository, then proceed with actual implementation.

## Implemented increment · local set preparation

Ordered local playlists, a manually consumed next-track queue, and latest distinct playback-start history now have working library controls and restart persistence. Bounded revisioned documents preserve existing media through schema upgrades. The complete original product scope above remains applicable. Smart playlists and versioned JSON exchange are implemented in the increment below. Natural-end queue progression is implemented below; intelligent automatic transitions and session replay remain planned.

## Implemented increment · smart playlists and exchange

Saved smart-playlist rules select real local/practice metadata and favorites using bounded AND filters, ordering and limits. Versioned smallkan JSON imports/exports manual ordered references or smart rules, retaining missing media references and generating fresh playlist identities. M3U/PLS local-file exchange and natural-end queue progression are implemented below. Other formats, intelligent automatic transitions and session replay remain future work. The full product scope above is preserved.

## Implemented increment · queue progression and text playlists

One transient deck owner can automatically load, consume and play the exact saved queue head on natural ending. Failure, empty queues and manual takeover stop progression safely; restart keeps it off. Bounded M3U/M3U8 and PLS import/export supports local-file references, explicit media resolution and stable identities. Desktop exports real media URLs; browser exports identity references. Text formats snapshot smart results. This increment preserves the full scope above; gapless/native scheduling, intelligent automix, streaming formats and session replay remain future work.

## Implemented increment · clock evidence and explicit resume

Bounded clock history and a user-triggered resume check improve investigation of the earlier startup and sustained-clock failures. Playback, metadata and diagnostic evidence remain intact. This increment does not qualify long-session playback or replace the remaining product requirements.

## Implemented increment · bounded playback readiness

Deck starts now require an advancing backend clock, and resume calls have a bounded shared readiness check. Pausing remains immediate. Full sustained playback qualification is recorded separately from startup functional correctness; all prior product scope remains applicable.

## Verification increment · full-duration qualification

A strict qualification gate now checks full-duration clock, signal, timing and disposal evidence. One 1,200.1-second run passed all conditions. This does not establish a permanent fix for prior intermittent backend stalls or replace the remaining product/device requirements.

## Implemented increment · preloaded handoffs

Opt-in one-head preloading, shared audio-clock source boundaries and automatic equal-power fades support alternating direct-playback decks. Manual takeover, unavailable media, head conflicts and missed deadlines stop or cancel automation safely. Key-locked transitions prime the incoming processor before its audible boundary and include the outgoing processor’s drain time. Follow master carries to compatible queued tracks using their tempo maps. The source-end forecast integrates the complete non-looping rate plan, including rate changes during the fade. When both decks follow and their first beats are known, the incoming cue matches the outgoing deck’s audible beat phase at the transition boundary. Cues preserve as much of the intro as possible and fall back to the track start when the grid or fade length prevents alignment. An opt-in queue control also aligns position within 16-beat phrases, using detected structural boundaries as anchors where available. The local estimator samples decoded audio for sustained level or texture changes across 4/4 bars. It limits analysis on long tracks to the intro and outro. Estimated boundaries are visible on the scrolling and overview waveforms, with a timestamp selector that seeks through the normal deck command. Cue choice falls back to the first-beat phrase grid when it lacks a usable detection, and preserves the scheduled end and fade. If the cue would leave too little audio, progression falls back to beat alignment or the track start. Device/perceptual gaplessness, structural labeling beyond estimated boundaries, and intelligent set selection remain future requirements.

## Correctness increment · immediate rhythm replanning

Tempo and pattern edits refill cancelled rhythm scheduling synchronously, preserving the existing consumed-step deduplication and native audio start times. This addresses a reproducible near-boundary deadline gap; full performance/device qualification remains evidence-based.

## Implemented increment · step dynamics

Manual per-step velocity and probability now control the shared sequencer, with backward-compatible saved data and stable seeded decisions during replanning. Hidden-bar values persist. MIDI/pressure input, recorded performance replay and per-instrument microtiming remain planned; the full product scope above is retained.

## Implemented increment · quantized recording and instrument delay

Live pad overdub records enabled notes on the nearest swung sixteenth of the active loop. Per-instrument 0–50 ms delay provides bounded late microtiming. Saved patterns remain compatible and transient recording is disarmed on stop/restart. Early offsets, count-in, erase recording, audio capture and input-latency compensation remain future work.

## Verification increment · repeated live-set transitions

The live-set reliability mode repeatedly exercises preloaded gapless handoffs and timed crossfades throughout a 35-minute direct-deck interval. Simulated MIDI Note On input also exercises quantized loop launch, one-shot launch, loop stop, and named scene switching, with a rendered pitch check on the key-locked loop. Continuous following avoids rebuilding fresh native automation plans. The explicit Resume audio action can cycle a frozen running context while preserving the loaded decks. Product scope includes repeated and hardware qualification beyond this automated fixture.

Weekly and manually dispatched CI runs qualify 35 audio-clock minutes in Chromium with Beat Lab running throughout. The fixture verifies changed-rate pitch and keeps master tempo following and key lock active through gapless and crossfaded transitions on changing tempo maps. It verifies beat and phrase phase at both types of handoff, measures rendered beat and phrase markers from both decks during fades and checks the deck mix for silent render blocks while monitoring Beat Lab independently. Physical output remains covered by device tests.

## Playback recovery increment

During active playback the engine attempts one context recovery for a sustained frozen clock position and retains the sources and diagnostic evidence. The live-set qualification can exercise unmuted physical output while keeping the same transition, clock and signal assertions. Bluetooth profile changes remain controlled by the operating system.

## Beat Lab recording count-in

Beat Lab supports an optional four-beat count-in for quantized pad overdub. The shared master clock schedules the clicks alongside the playing pattern. Pad hits monitor during the count-in and write notes only after the four beats. Cancelling the count-in or stopping the pattern disarms the recording.

## Beat Lab recording modes and undo

Armed pad recording supports overdub, erase of the nearest quantized note, and replace of the touched instrument’s active loop on its first tap. Undo retains the last 64 recording edits in memory with original note state, velocity and probability. Pattern replacement clears the history.

## Beat Lab signed microtiming and MIDI velocity

Each instrument can move sequenced hits up to 50 ms early or late relative to the swung grid. Beat Lab accepts standard MIDI Note On messages on notes 36–51 with input explicitly enabled in Electron and the browser preview. Electron uses an opt-in native input listener in the main process and forwards bounded pad note events through the sandboxed bridge. Chromium permission defaults stay in place. Note velocity scales live monitor gain and is stored per recorded hit.

## Beat Lab MIDI Learn

Each pad supports a saved note and channel assignment in Electron and the browser preview. Learning consumes one Note On without triggering or recording a hit. The app rejects duplicate custom bindings, applies learned bindings ahead of defaults and offers a per-pad reset.

## Beat Lab controller profiles

Incoming MIDI notes route through the sending controller’s saved pad profile. The legacy mapping becomes Default for unconfigured controllers. The selected profile supports validated, versioned JSON import/export without embedding a device identity.

## MIDI transport and crossfader learning

Per-controller MIDI profiles retain mappings for Play, Cue and Sync on both decks and for the crossfader. Transport learns Note On, and the crossfader learns an absolute 7-bit Control Change. MIDI stays active across workspace changes and routes through the same studio commands as the on-screen controls.

## MIDI channel controls, hot cues and loops

Each controller profile saves deck volume and three-band EQ as absolute MIDI CC bindings. Hot Cue 1–4 and loop toggle on each deck use MIDI Note On. Loop toggle uses the deck’s selected length. Existing pad, transport and crossfader assignments retain their slots.

## Complete MIDI profile exchange

Version 2 MIDI profile files include pad, deck and mixer assignments without controller identity. Import applies to the selected controller. Legacy version 1 files replace pad assignments while preserving deck and mixer mappings. Validate all assignments before saving and reject conflicts across pad and deck notes and within CC assignments.

## MIDI pickup

Optional MIDI pickup gates learned absolute mixer CC until the hardware position reaches or crosses the current software value. It covers deck volume, three-band EQ, and crossfader. A change from another control requires pickup again. The preference saves locally and defaults to off.

## Beat Lab MIDI recording calibration

A selected MIDI controller can be calibrated with eight taps against the existing metronome. Save the bounded signed median locally per controller and subtract it from MIDI pad receipt time before recording quantization. Monitor at the actual receipt time. Mapping files exclude calibration so each controller can be calibrated on its own device.

## Beat Lab MIDI aftertouch

In Overdub and Replace, store the higher of the MIDI strike velocity and peak pressure for each recorded hit. Polyphonic aftertouch matches controller, channel and note. Channel pressure applies to held hits on that controller and channel. Release and disarm end pressure capture. Undo treats the strike and pressure as one edit, and saved patterns use their existing velocity field.

## Beat Lab live builds and drops

A performer can queue an impact for the next bar or trigger it after a one-bar rising snare roll. Both actions follow the shared audio clock, use current pad samples and leave deck playback and stored patterns in place. Cancellation clears future hits. Breakbeat, UK funky, Jersey club and Amapiano provide editable drum grids.

Saved Beat Lab arrangements appear as one-touch Live scene buttons. A scene starts or replaces the current arrangement at the next bar through the existing transport. The performer can see the queued and playing states.

## Quantized clips over live scenes

Imported pad WAVs and trimmed slices can launch as one-shots on the next master beat or as tempo-fitted one-, two-, or four-bar loops on the next bar. Native sources mix alongside the decks and active arrangement. Scenes do not reset clips. Tempo changes retime queued starts and update live loop speed. An optional key-lock processor preserves loop pitch within the supported 0.75×–1.25× fitting range. It starts processing before the audible boundary, mirrors live tempo changes, and corrects the phase difference from its buffered audio while the source continues to play. Without key lock, loop fitting shifts pitch. Cancelling a queued clip, replacing its pad assignment and disposing the engine release its source.

## MIDI Learn for live performance

Per-controller Note On bindings can launch or stop each imported pad clip and launch a named scene. Clip launch commands share quantization and key-lock settings with the panel. Scene targets use saved names, and switching uses the normal next-bar transport. Profile exchange preserves earlier pad and deck mappings.
