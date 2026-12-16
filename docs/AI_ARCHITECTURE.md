# Local musical intelligence

The first release uses authored lessons, digital signal processing and deterministic rules. It requires no model download or API key. Practice track labels come from their composition scores. Imported track labels carry an estimator version or an explicit manual status.

## Feature extraction

Tag parsing supplies title, artist and genre when available. Decoded PCM supplies duration and waveform samples. Electron sends up to 90 seconds of mono 11,025 Hz float PCM to a fixed Python process via stdin. The worker estimates pulse period from autocorrelation of positive changes in low-frequency spectral energy. It refines the peak lag and uses a beat phase estimate to project a constant-tempo grid. Chroma accumulates spectral peaks by pitch class. Rotated major and minor key profiles supply a candidate tonal centre. Thresholds leave weak results unknown. The correlation strength is a diagnostic and has no calibrated probability interpretation.

The browser fallback estimates tempo from time-domain energy changes in a Web Worker. Imported key estimation is available in the desktop build with Python installed. Silence, short clips, quiet intros, modulations, swing, syncopation, key ambiguity and half/double tempo need human review. Manual track corrections persist.

## Ranking, plans and feedback

Candidate ranking excludes the reference track. Default weights are 0.6 for tempo and 0.4 for key, with function-level configurable weights. A gap of 18% or more gives zero tempo credit. Relative keys score highest, and adjacent circle-of-fifths relationships get partial credit. Available-feature weights are renormalized. Cards show the evidence behind the ranking. Like/skip records stay local. Personalized learning from feedback is planned.

The four-bar blend planner computes the necessary playback rate and duration from deck metadata. It rejects speed changes beyond ±25%. The user can preview the text, approve the action and cancel or take over the fader. It assumes 4/4 and cannot assess vocals, phrases or audience response. Musical transition previews and edit-aware timing need held-out listening trials.

The beat generator emits a one-bar boolean grid for sixteen instruments. Ten authored genre presets supply a starting pattern. A seeded pseudo-random generator creates editable percussion variations. Synthetic voices render the result locally.

## Future inference

Evaluate licensed pretrained providers for stems, embeddings, vocal detection and genre independently. Record dataset and model licenses, weight redistribution terms, runtime, RAM, platform support, model version and reference-set metrics before offering an explicit install. Separate model processes from playback. Structured actions from an optional local or remote language model must pass a tool allowlist, typed validation, permission checks and approval. Audio files and feedback require explicit authorization to leave the machine.

Evaluate generalization using independent rights-cleared music and DJ-labelled transitions. Report BPM accuracy with and without octave tolerance, tonal accuracy, beat timing errors, failure coverage, ranking quality and blind listening scores. The six original practice arrangements are regression fixtures. New music is required to establish broader accuracy. Consented preference models, sparse genre-bridge search and audio-verified transition generation follow the roadmap.

## Tempo-change estimator version 2

A new conservative onset-interval pass finds six consecutive stable low-band pulse intervals. It emits an initial tempo and ordered change candidates when the local pulse rate changes by at least 3 BPM or 3.5%. Candidate tempos are bounded to 65–185 BPM. Near-octave changes are suppressed as ambiguous. Only a map with accepted changes replaces the global initial BPM. Key estimation remains unchanged.

Analysis provenance is spectral-grid-py/2, with analyzedSeconds and estimated tempoChanges stored locally. The existing 90-second PCM limit remains. Manual metadata and maps are retained during retry. The constant original arrangements, a synthetic 120→100→150 sequence, silence and interrupted pulses are regression material. Broader musical generalization, smooth ramp detection and downbeat confidence remain open.

## Complex-rhythm estimator version 3

The regular six-interval detector remains the first pass. If it finds no changes, a bounded eight-second tempogram-like pass evaluates correlations at one, two and three candidate beat lags. Low-band onset flux dominates, with a 15% normalized wide-band contribution. One-second window hops are grouped into stable local tempo runs, and a phase-coherence split refines each proposed transition. Near-octave jumps remain suppressed.

Regression material now includes swung hats, missing kicks, snare backbeats and syncopated ghost kicks, with both constant and changing tempo. The changing complex fixture requires estimated points within one second and tempo within 2 BPM. These bounds describe fixtures, not general musical accuracy. The 90-second coverage limit and manual review remain in effect.
