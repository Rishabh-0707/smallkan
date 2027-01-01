# Feature matrix

Rows trace the supplied master specification, including requirements repeated across modes and milestones. IDs derive from section and requirement text. The section title supplies the module. Platform and infrastructure requirements use All for experience level. Status applies only to the named capability. The full source, examples and constraints remain in PRODUCT_REQUIREMENTS.md.


## 2. Fundamental product principles

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-06010E4F1 | Software-first: dedicated DJ hardware must not be mandatory | All | P2 | Local application state | Exercise software-first: dedicated DJ hardware must not be mandatory in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-41B1EF29A | AI-assisted: AI helps users make decisions rather than replacing creative control | All | P2 | Local application state | Exercise aI-assisted: AI helps users make decisions rather than replacing creative control in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EEFF7F962 | Beginner-friendly: users should not require prior musical knowledge | All | P2 | Local application state | Exercise beginner-friendly: users should not require prior musical knowledge in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-04F199614 | Professional-grade ambition: advanced users must have detailed manual controls | All | P2 | Local application state | Exercise professional-grade ambition: advanced users must have detailed manual controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-76E16E1C1 | Offline-first: core audio playback, mixing, beat generation and practice must work without internet | Basic | P2 | Local application state | Exercise offline-first: core audio playback, mixing, beat generation and practice must work without internet in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BECE7AE68 | Real-time reliability: audio playback must never depend on a remote backend or LLM response | All | P2 | Local application state | Exercise real-time reliability: audio playback must never depend on a remote backend or LLM response in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8FCF2A4A1 | Modular architecture: components must be independently maintainable and extensible | All | P2 | Local application state | Exercise modular architecture: components must be independently maintainable and extensible in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0C80C8EFF | Non-destructive editing: preserve original audio files | All | P2 | Local application state | Exercise non-destructive editing: preserve original audio files in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B71533718 | Privacy-first: local music files remain local unless explicitly authorized | All | P2 | Local application state | Exercise privacy-first: local music files remain local unless explicitly authorized in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C2F9A5E01 | Progressive complexity: beginner users should not be overwhelmed by advanced controls | All | P2 | Local application state | Exercise progressive complexity: beginner users should not be overwhelmed by advanced controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9FE736F86 | No mandatory paid APIs for core functionality | All | P2 | Local application state | Exercise no mandatory paid APIs for core functionality in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-71946A01D | All features described in this document must remain in the long-term product scope | All | P2 | Local application state | Exercise all features described in this document must remain in the long-term product scope in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8B4CFB63E | Do not implement fake functionality | All | P2 | Local application state | Exercise do not implement fake functionality in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-50600E5C2 | Do not generate fabricated music analysis results, AI recommendations or performance metrics | All | P2 | Local application state | Exercise do not generate fabricated music analysis results, AI recommendations or performance metrics in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7D8F96B02 | Prefer a smaller functioning vertical slice over a large nonfunctional prototype | All | P2 | Local application state | Exercise prefer a smaller functioning vertical slice over a large nonfunctional prototype in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 3.1 Basic — Learn & Mix

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-57EBF8DEA | Interactive onboarding | Basic | P1 | Local application state | Exercise interactive onboarding in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-29E56B04D | Simplified dual-deck interface | Basic | P2 | Local application state | Exercise simplified dual-deck interface in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6571D48F9 | Beginner-friendly terminology | Basic | P2 | Local application state | Exercise beginner-friendly terminology in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-90F8F8613 | Contextual tooltips | Basic | P2 | Local application state | Exercise contextual tooltips in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E68B8E98F | Interactive music theory lessons | Basic | P2 | Local application state | Exercise interactive music theory lessons in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EE16DDDBE | Automatic BPM detection | Basic | P1 | Local application state | Exercise automatic BPM detection in its target workflow and verify the outcome after repeat use. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-6D702BFA2 | Automatic beat synchronization | Basic | P1 | Local application state | Exercise automatic beat synchronization in its target workflow and verify the outcome after repeat use. | PARTIAL | Instant Sync and automatic phase alignment in preloaded handoffs on compatible following decks. Phase quality depends on the grid. |
| SK-8530EFDE4 | Guided transitions | Basic | P1 | Local application state | Exercise guided transitions in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-9A2F4F008 | Simplified crossfader | Basic | P1 | Local application state | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-1D430EC04 | Basic three-band EQ | Basic | P1 | Local application state | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-F8DFD8C1C | Recommended next tracks | Basic | P1 | Local application state | Load known tracks, inspect the reasons and preview the plan before initiating a blend. | IMPLEMENTED | Deterministic tempo/key rules and four-bar A-to-B blend. |
| SK-F7DDDE82B | One-click effects | Basic | P2 | Local application state | Exercise one-click effects in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F2D439CF6 | Preset beat patterns | Basic | P2 | Local application state | Exercise preset beat patterns in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-69B4F7BBC | Virtual drum pads | Basic | P1 | Local application state | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-72A5BD08E | Guided remixing | Intermediate | P2 | Local application state | Exercise guided remixing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2AFACD6C0 | AI DJ tutor | Basic | P1 | Local application state | Exercise aI DJ tutor in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-8D5F89CB2 | Practice exercises | Basic | P1 | Local application state | Perform the relevant exercise with a local track and reopen the app to confirm saved progress. | IMPLEMENTED | Progress and settings are per local profile. |
| SK-8480279CA | Real-time mistake explanations | Basic | P2 | Local application state | Exercise real-time mistake explanations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D374D9262 | Built-in original practice music | Basic | P1 | Local application state | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |

## 3.2 Intermediate — Create & Remix

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-4699BB17D | Manual beatmatching | Intermediate | P2 | Local application state | Exercise manual beatmatching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-919D4FFB5 | Pitch and tempo controls | Intermediate | P2 | Local application state | Exercise pitch and tempo controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D530CF946 | Hot cues | Intermediate | P1 | Local application state | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-A6F057220 | Manual beatgrid editing | Intermediate | P2 | Local application state | Exercise manual beatgrid editing in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Persistent BPM and first-downbeat editor for constant-tempo 4/4. Existing loops retain their region. |
| SK-8AB7F3F9A | Beat jump | Intermediate | P2 | Local application state | Exercise beat jump in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1D6FEE80E | Advanced looping | Intermediate | P2 | Local application state | Exercise advanced looping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-249C3B153 | Custom drum patterns | Intermediate | P2 | Local application state | Exercise custom drum patterns in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-893280CE0 | Performance pads | Intermediate | P2 | Local application state | Exercise performance pads in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-451C36171 | Live sampling | Intermediate | P2 | Local application state | Exercise live sampling in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0859B06C3 | Stem separation | Intermediate | P2 | Local application state | Exercise stem separation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-60ABB3D51 | Vocal chopping | Intermediate | P2 | Local application state | Exercise vocal chopping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C14AACE9C | Mashup creation | Intermediate | P2 | Local application state | Exercise mashup creation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BDDF15986 | Smart effects | Intermediate | P2 | Local application state | Exercise smart effects in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-034FF1B9D | Genre bridging | Intermediate | P2 | Local application state | Exercise genre bridging in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-475561BF5 | Harmonic mixing | Intermediate | P2 | Local application state | Exercise harmonic mixing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2B9503914 | Custom transitions | Intermediate | P2 | Local application state | Exercise custom transitions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7FD49418D | Performance recording | Intermediate | P1 | Local application state | Exercise performance recording in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-7D54EF340 | Energy management | Intermediate | P2 | Local application state | Exercise energy management in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1DB482AA5 | Optional AI assistance | Intermediate | P2 | Local application state | Exercise optional AI assistance in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-07E6AB871 | Mobile controller | Intermediate | P2 | Local application state | Exercise mobile controller in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-AC7C081B4 | Custom keyboard shortcuts | Intermediate | P2 | Local application state | Exercise custom keyboard shortcuts in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 3.3 Advanced — Master & Perform

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-C9714628A | Four or more decks | Advanced | P2 | Local application state | Exercise four or more decks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C99204F44 | Advanced audio routing | Advanced | P2 | Local application state | Exercise advanced audio routing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-139B62D8F | Independent headphone cueing | Advanced | P2 | Local application state | Exercise independent headphone cueing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-08CA05FB9 | Professional mixer controls | Advanced | P1 | Local application state | Exercise professional mixer controls in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-DE3D9A36E | Dynamic beatgrids | Advanced | P2 | Local application state | Exercise dynamic beatgrids in its target workflow and verify the outcome after repeat use. | PARTIAL | Manual piecewise tempo maps drive waveforms, loops, live BPM and instantaneous sync. Bounded onset-based tempo-change estimates and continuous master-rate following are available. Generalized ramp detection and pitch-preserving stretching remain planned. |
| SK-30C31507B | High-quality time stretching | Advanced | P2 | Local application state | Exercise high-quality time stretching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2BE0993A0 | Advanced scratching | Advanced | P2 | Local application state | Exercise advanced scratching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0E1EED61D | Slip mode | Advanced | P2 | Local application state | Exercise slip mode in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-558CB63DB | DVS and vinyl emulation | Advanced | P2 | Local application state | Exercise dVS and vinyl emulation in its target workflow and verify the outcome after repeat use. | RESEARCH_REQUIRED | Rights, device capability or independent evaluation required. |
| SK-CDAF6C010 | Live multitrack sequencing | Advanced | P2 | Local application state | Exercise live multitrack sequencing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-35C2BD813 | Multitrack recording | Advanced | P2 | Local application state | Exercise multitrack recording in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3CF55F9FF | Advanced synthesis | Advanced | P2 | Local application state | Exercise advanced synthesis in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9E500E457 | Custom automation | Advanced | P2 | Local application state | Exercise custom automation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2C9395B33 | Advanced effects chains | Advanced | P2 | Local application state | Exercise advanced effects chains in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-AB0EC0EDA | Live performance scenes | Advanced | P2 | Local application state | Exercise live performance scenes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-06EF7778B | Multiple controller support | Advanced | P2 | Local application state | Exercise multiple controller support in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-35FB1EDB8 | MIDI/HID mapping | Advanced | P2 | Local application state | Exercise mIDI/HID mapping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B443F18F9 | Personalized AI models | Advanced | P2 | Local application state | Exercise personalized AI models in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D90094C8A | Audio-verified transition generation | Advanced | P2 | Local application state | Exercise audio-verified transition generation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9877E67D9 | Advanced mashups | Advanced | P2 | Local application state | Exercise advanced mashups in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-94DEF79D4 | Collaborative performances | Advanced | P2 | Local application state | Exercise collaborative performances in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DA45029D5 | Stage lighting and visual synchronization | Advanced | P2 | Local application state | Exercise stage lighting and visual synchronization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1293A4584 | Professional performance analytics | Advanced | P2 | Local application state | Exercise professional performance analytics in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 4. AI automation modes

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-A5CE3C951 | Manual: user controls everything | All | P1 | Authorized audio and track features | Exercise manual: user controls everything in its target workflow and verify the outcome after repeat use. | PARTIAL | Available offline for the implemented lessons, suggestions and approved four-bar plan. |
| SK-F344756C3 | Learning: AI teaches and guides | Basic | P1 | Local deck and mixer state | Start a first mix with inline prompts, then repeat in Practice by ear mode and review the measured blend. | PARTIAL | Offline coaching uses actual deck timing and control moves. Artistic judgment and audience response are left to the DJ. |
| SK-8F3402940 | Assisted: AI recommends actions | All | P1 | Authorized audio and track features | Exercise assisted: AI recommends actions in its target workflow and verify the outcome after repeat use. | PARTIAL | Available offline for the implemented lessons, suggestions and approved four-bar plan. |
| SK-62DB26A1E | Semi-automatic: AI executes user-approved actions | All | P1 | Authorized audio and track features | Exercise semi-automatic: AI executes user-approved actions in its target workflow and verify the outcome after repeat use. | PARTIAL | Available offline for the implemented lessons, suggestions and approved four-bar plan. |
| SK-FD38F7EF4 | Automix: automated track selection and transitions within configured limits | All | P2 | Authorized audio and track features | Exercise automix: automated track selection and transitions within configured limits in its target workflow and verify the outcome after repeat use. | PARTIAL | Sequential progression plus preloaded alternating deck boundaries and 2/4-second fades with key-lock compensation. Compatible following decks match beat phase. Opt-in phrase alignment uses detected structural changes on compatible grids. Intelligent selection remains planned. |
| SK-EB23D0A61 | Beat synchronization | All | P1 | Authorized audio and track features | Perform the matching command in the active lesson and confirm persisted progression. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-6313EDE1F | Track selection | All | P2 | Authorized audio and track features | Exercise track selection in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BE69AA665 | Transition recommendations | All | P2 | Authorized audio and track features | Exercise transition recommendations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-09DEBCFBB | Effects assistance | All | P2 | Authorized audio and track features | Exercise effects assistance in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DFB8128A9 | Beat generation | All | P2 | Authorized audio and track features | Exercise beat generation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A06E14549 | Loop recommendations | All | P2 | Authorized audio and track features | Exercise loop recommendations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0143B93D3 | Performance warnings | All | P2 | Authorized audio and track features | Exercise performance warnings in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-37B1CAE30 | Learning assistance | Basic | P1 | Authorized audio and track features | Perform the relevant exercise with a local track and reopen the app to confirm saved progress. | IMPLEMENTED | Progress and settings are per local profile. |
| SK-5BFDB1575 | Remix assistance | Intermediate | P2 | Authorized audio and track features | Exercise remix assistance in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 01 — Mix Studio

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-11939E9FC | Dual decks, expandable to four or more | All | P2 | Audio graph and transport | Exercise dual decks, expandable to four or more in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-021C7569D | Independent audio playback | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-2672EB946 | Play, pause, stop and seek | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | PARTIAL | Cue pauses and returns to a cue. Deck faders are adjustable and input trim is fixed. |
| SK-2964FE256 | Drag-and-drop track loading | All | P1 | Audio graph and transport | Exercise drag-and-drop track loading in its target workflow and verify the outcome after repeat use. | PARTIAL | Local metadata, protected original media and implemented adapters. Job cancellation/retry, external cover extraction and expanded indexes remain open. |
| SK-8C08F8ECE | Actual audio waveform visualization | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-48F4C95F6 | Overview and scrolling waveforms | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-2DCF91B9C | Beat markers | All | P1 | Audio graph and transport | Exercise beat markers in its target workflow and verify the outcome after repeat use. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-DCF48EFD9 | Downbeat markers | All | P2 | Audio graph and transport | Exercise downbeat markers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6B611A778 | BPM detection | All | P1 | Audio graph and transport | Exercise bPM detection in its target workflow and verify the outcome after repeat use. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-576B8DA07 | Musical key detection | All | P1 | Audio graph and transport | Exercise musical key detection in its target workflow and verify the outcome after repeat use. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-0B0B056CA | Beatgrid visualization | All | P1 | Audio graph and transport | Exercise beatgrid visualization in its target workflow and verify the outcome after repeat use. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-71AE67E38 | Manual beatgrid correction | All | P2 | Audio graph and transport | Exercise manual beatgrid correction in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Persistent BPM and first-downbeat editor for constant-tempo 4/4. Existing loops retain their region. |
| SK-45B9DC3C3 | Automatic beatmatching | All | P1 | Audio graph and transport | Exercise automatic beatmatching in its target workflow and verify the outcome after repeat use. | PARTIAL | Instant Sync and automatic phase alignment in preloaded handoffs on compatible following decks. Phase quality depends on the grid. |
| SK-7D790BA7B | Manual beatmatching | All | P2 | Audio graph and transport | Exercise manual beatmatching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7C2921365 | Beat phase synchronization | All | P1 | Audio graph and transport | Exercise beat phase synchronization in its target workflow and verify the outcome after repeat use. | PARTIAL | Instant Sync and automatic phase alignment in preloaded handoffs on compatible following decks. Phase quality depends on the grid. |
| SK-78DBA2265 | Tempo adjustment | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-D2FCB0E6C | Pitch adjustment | All | P2 | Audio graph and transport | Exercise pitch adjustment in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9540BFDE9 | Pitch-preserving key lock | All | P2 | Audio graph and transport | Exercise pitch-preserving key lock in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Local WSOLA pitch compensation with manual/followed tempo. Reference render latency about 101–107 ms, uncompensated. Listening and transient quality remain pending. |
| SK-95FCC5E9E | Time stretching | All | P2 | Audio graph and transport | Exercise time stretching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F1C537B03 | Crossfader | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-954721733 | Adjustable crossfader curves | All | P2 | Audio graph and transport | Exercise adjustable crossfader curves in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A515432E9 | Independent channel gain | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | PARTIAL | Cue pauses and returns to a cue. Deck faders are adjustable and input trim is fixed. |
| SK-2B7C01885 | Three-band EQ | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-519F88F6B | Advanced filters | All | P2 | Audio graph and transport | Exercise advanced filters in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-47CC4F67D | Audio level meters | All | P1 | Audio graph and transport | Exercise audio level meters in its target workflow and verify the outcome after repeat use. | PARTIAL | Local master controls, measured master level and compressor limiting. Session restores deck IDs and selected settings. Full routing and performance snapshots remain open. |
| SK-EA3C1C6FE | Master volume | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-ADD3E7620 | Hot cues | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-F699856EE | Multiple cue banks | All | P2 | Audio graph and transport | Exercise multiple cue banks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D336E87AA | Automatic and manual looping | All | P2 | Audio graph and transport | Exercise automatic and manual looping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-86307F894 | Beat jump | All | P2 | Audio graph and transport | Exercise beat jump in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DA1CED9C4 | Slip mode | All | P2 | Audio graph and transport | Exercise slip mode in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5BFE9C681 | Virtual jog wheels | All | P2 | Audio graph and transport | Exercise virtual jog wheels in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C916F20DB | Scratching | All | P2 | Audio graph and transport | Exercise scratching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-73C099A41 | DVS | Advanced | P2 | Audio graph and transport | Exercise dVS in its target workflow and verify the outcome after repeat use. | RESEARCH_REQUIRED | Rights, device capability or independent evaluation required. |
| SK-3B0DD7B16 | Independent headphone cueing | All | P2 | Audio graph and transport | Exercise independent headphone cueing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7A44C29BA | Master and cue audio buses | All | P2 | Audio graph and transport | Exercise master and cue audio buses in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FB813836E | External mixer support | All | P2 | Audio graph and transport | Exercise external mixer support in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1AF14C021 | Smart transitions | All | P2 | Audio graph and transport | Exercise smart transitions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1287E99FC | Emergency loop and transition controls | All | P2 | Audio graph and transport | Exercise emergency loop and transition controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 02 — Music Library

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-F44BD0C03 | Import local MP3, WAV, FLAC and other supported files | All | P2 | Authorized audio and track features | Exercise import local MP3, WAV, FLAC and other supported files in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-90290E27A | Folder import | All | P2 | Authorized audio and track features | Exercise folder import in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-34E8C56C5 | Drag-and-drop import | All | P2 | Authorized audio and track features | Exercise drag-and-drop import in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F524B1FE3 | Audio metadata extraction | All | P1 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-503611CBF | Album artwork | All | P1 | Authorized audio and track features | Exercise album artwork in its target workflow and verify the outcome after repeat use. | PARTIAL | Local metadata, protected original media and implemented adapters. Job cancellation/retry, external cover extraction and expanded indexes remain open. |
| SK-12F02B8A6 | Track duration | All | P1 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-DAEC94FBD | BPM and musical key | All | P2 | Authorized audio and track features | Exercise bPM and musical key in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9B2D12D08 | Genre classification | All | P2 | Authorized audio and track features | Exercise genre classification in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-08C23412A | Mood classification | All | P2 | Authorized audio and track features | Exercise mood classification in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8A45119D6 | Energy analysis | All | P2 | Authorized audio and track features | Exercise energy analysis in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-62AAE1ECE | Vocal activity | All | P2 | Authorized audio and track features | Exercise vocal activity in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-17269C453 | Song structure | All | P2 | Authorized audio and track features | Exercise song structure in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7BB7E4D7C | Audio quality indicators | All | P2 | Authorized audio and track features | Exercise audio quality indicators in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-248DDC02B | Search, filtering and sorting | All | P1 | Authorized audio and track features | Exercise search, filtering and sorting in its target workflow and verify the outcome after repeat use. | PARTIAL | Local metadata, protected original media and implemented adapters. Job cancellation/retry, external cover extraction and expanded indexes remain open. |
| SK-5B494272E | Playlists | All | P2 | Authorized audio and track features | Exercise playlists in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Create, rename, delete and order local reference playlists; 100 playlists and 2,000 tracks each. Smart rules and versioned JSON exchange are also available. |
| SK-6E1C3AE24 | Smart playlists | All | P2 | Authorized audio and track features | Exercise smart playlists in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Live AND rules for text/genre, BPM bounds, source and favorites; ordered before a bounded limit. Unknown BPM excluded only when bounded. |
| SK-AB897ED6E | Favourites | All | P1 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-B5144519B | Recently played songs | All | P2 | Authorized audio and track features | Exercise recently played songs in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Latest explicit start per distinct track, bounded to 100; deck and local timestamp persist across restart. |
| SK-F9388E47C | Duplicate detection using content hashes | All | P1 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-E34766322 | Missing-file detection | All | P2 | Authorized audio and track features | Exercise missing-file detection in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F816D78F1 | Library organization | All | P2 | Authorized audio and track features | Exercise library organization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A0C638DF6 | Audio similarity search | All | P2 | Authorized audio and track features | Exercise audio similarity search in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-181439A70 | Natural language search | All | P2 | Authorized audio and track features | Exercise natural language search in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-328751478 | Sample library | All | P2 | Authorized audio and track features | Exercise sample library in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A38FEC504 | Playlist import/export | All | P2 | Authorized audio and track features | Exercise playlist import/export in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | JSON rules/references and M3U/M3U8/PLS snapshots. Explicit file selection resolves external paths; native exports local file URLs, browser exports identities. |
| SK-B11167468 | Library migration | All | P2 | Authorized audio and track features | Exercise library migration in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-817EB6908 | Large-library indexing | All | P2 | Authorized audio and track features | Exercise large-library indexing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3C47B6D69 | Persistent track analysis | All | P1 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-5844F0151 | LocalMusicProvider | All | P1 | Authorized audio and track features | Exercise localMusicProvider in its target workflow and verify the outcome after repeat use. | PARTIAL | Local metadata, protected original media and implemented adapters. Job cancellation/retry, external cover extraction and expanded indexes remain open. |
| SK-C09448A8B | OpenDatasetMusicProvider | All | P2 | Authorized audio and track features | Exercise openDatasetMusicProvider in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1DF92CF15 | SpotifyMusicProvider | All | P2 | Authorized audio and track features | Exercise spotifyMusicProvider in its target workflow and verify the outcome after repeat use. | RESEARCH_REQUIRED | Rights, device capability or independent evaluation required. |
| SK-E4FC63AFF | YouTubeMusicProvider | All | P2 | Authorized audio and track features | Exercise youTubeMusicProvider in its target workflow and verify the outcome after repeat use. | RESEARCH_REQUIRED | Rights, device capability or independent evaluation required. |
| SK-CC5EBB121 | BeatportMusicProvider | All | P2 | Authorized audio and track features | Exercise beatportMusicProvider in its target workflow and verify the outcome after repeat use. | RESEARCH_REQUIRED | Rights, device capability or independent evaluation required. |
| SK-30F14269A | Future authorized streaming providers | All | P2 | Authorized audio and track features | Exercise future authorized streaming providers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 03 — AI Copilot

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-0A7F5DB64 | Next-track recommendations | All | P1 | Local track features, deck transport and queue | Play either deck, choose a set direction, then stage a pick on the idle deck or add it to the queue. | IMPLEMENTED | Up to three picks. Staging leaves the destination paused and is disabled while automatic progression is armed. |
| SK-C1A177AE3 | Compatibility ranking | All | P2 | Authorized audio and track features | Compare shortlists with different reference tempos, goals and recent playback history. | IMPLEMENTED | Live tempo, known key relationships, deck rate limits and a penalty for recent starts. Missing tempo and key remain unknown. |
| SK-C7AF502A9 | Harmonic mixing | All | P2 | Authorized audio and track features | Exercise harmonic mixing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-292F366A2 | Transition planning | All | P2 | Authorized audio and track features | Exercise transition planning in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CF70E6A0D | Transition timing | All | P2 | Decoded waveform RMS, estimated phrase markers, beatgrid and playback position | Play a known structural change and verify the Copilot shows the upcoming bar, source time, beats remaining and measured evidence. | IMPLEMENTED | Advisory eight-bar lookahead. A deck loop or unknown grid withholds timing. |
| SK-58A01D498 | Mix-in and mix-out recommendations | All | P2 | Both decoded track envelopes, phrase markers and beatgrids | Review an outgoing downbeat and an incoming cue selected as a pair, including on changing-tempo grids. | IMPLEMENTED | Four-bar overlap with known downbeats and supported deck rates. Scores phrase changes and source levels. |
| SK-BF923C031 | Audio-verified transition previews | All | P2 | Loaded local audio, Web Audio scheduling and key lock | Audition aligned variable-tempo excerpts, then approve the same cue and measure beat phase and rendered pitch during the live fade. | IMPLEMENTED | Preview bypasses mixer effects and the master recorder. Preview and live blend respect each deck’s key-lock setting. |
| SK-12B5C351C | Vocal overlap warnings | All | P2 | Decoded stereo audio and aligned blend bars | Flag simultaneous centered, modulated midrange and suggest lower-overlap cues when available. | PARTIAL | Vocal-like signal heuristic. Centered instruments can trigger it, and some vocals may be missed. |
| SK-51A352855 | Bassline clash warnings | All | P2 | Decoded low-band audio and planned crossfader | Flag bars with comparable bass from both decks, audition an incoming low-shelf cut, and restore baseline EQ after an approved blend. | IMPLEMENTED | Source-level overlap estimate. Recommends a temporary EQ move or a playable pair of cleaner cues. |
| SK-37D987C63 | Phrase alignment | All | P2 | Authorized audio and track features | Exercise phrase alignment in its target workflow and verify the outcome after repeat use. | PARTIAL | Opt-in queue alignment uses detected structural boundaries as 16-beat phrase anchors and falls back to the first-beat grid. |
| SK-9774DF146 | Genre bridging | All | P2 | Authorized audio and track features | Exercise genre bridging in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FB1B6CCCA | Energy management | All | P2 | Set direction, local track tempo and decoded source levels | Compare hold, build and reset shortlists and observe cues at relative level changes or quieter bars. | PARTIAL | Timing uses sampled source RMS. Tempo guides pace, and audience response is left to the DJ. |
| SK-C6316A102 | AI mix recovery | All | P2 | Authorized audio and track features | Exercise aI mix recovery in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EC9931EB8 | Automatic cue suggestions | All | P2 | Authorized audio and track features | Exercise automatic cue suggestions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A19E17C3E | Smart loop recommendations | All | P2 | Authorized audio and track features | Exercise smart loop recommendations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7CFFC1723 | AI beat generation | All | P1 | Local genre presets and Beat Lab clock | Load a suggested percussion layer, then queue another at the next bar during an active pattern. | PARTIAL | Editable preset variants follow the selected direction and master tempo. Active arrangements, pad recording and queued edits are guarded. |
| SK-44D6B9834 | AI drop generation | All | P2 | Authorized audio and track features | Exercise aI drop generation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4F19986E6 | Mashup recommendations | Intermediate | P2 | Authorized audio and track features | Exercise mashup recommendations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DE01EB2CD | Song restructuring | All | P2 | Authorized audio and track features | Exercise song restructuring in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C5E0F9A58 | Context-aware help | All | P2 | Authorized audio and track features | Exercise context-aware help in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A20D839E0 | Natural language instructions | All | P2 | Authorized audio and track features | Exercise natural language instructions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1FE020C71 | Optional voice commands | All | P2 | Authorized audio and track features | Exercise optional voice commands in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EED4CA54D | Personalized recommendations | All | P2 | Authorized audio and track features | Exercise personalized recommendations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CBAC05596 | Performance memory | All | P2 | Authorized audio and track features | Exercise performance memory in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C6F31FDCC | Explainable recommendations | All | P1 | Authorized audio and track features | Inspect tempo adjustment, key fit and recent playback for each shortlisted track. | IMPLEMENTED | Dynamic candidates use their starting BPM for the rate estimate. The DJ approves and performs any transition. |

## Module 04 — DJ Academy

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-6E2D5B754 | What a DJ actually does | All | P2 | Command events and lesson progress | Exercise what a DJ actually does in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9A7567765 | Beats and rhythm | All | P2 | Command events and lesson progress | Exercise beats and rhythm in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-637F8C945 | Bars and musical phrases | All | P2 | Command events and lesson progress | Exercise bars and musical phrases in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C4B6D0EE2 | BPM | All | P2 | Command events and lesson progress | Exercise bPM in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-854D33B8F | Musical keys | All | P2 | Command events and lesson progress | Exercise musical keys in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C127BC341 | Song structure | All | P2 | Command events and lesson progress | Exercise song structure in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-19BA919A3 | Beatmatching | All | P2 | Command events and lesson progress | Exercise beatmatching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9A3030711 | Beatgrids | All | P2 | Command events and lesson progress | Exercise beatgrids in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D570F215A | Harmonic mixing | All | P2 | Command events and lesson progress | Exercise harmonic mixing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C7CA4B6C9 | Crossfading | All | P2 | Command events and lesson progress | Exercise crossfading in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B525AC050 | Gain and EQ | All | P1 | Command events and lesson progress | Exercise gain and EQ in its target workflow and verify the outcome after repeat use. | PARTIAL | Initial two-deck local workflow. |
| SK-19A0B97E9 | Filters and effects | All | P2 | Command events and lesson progress | Exercise filters and effects in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E083D0600 | Hot cues | All | P1 | Command events and lesson progress | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-B3E67FC95 | Loops | All | P2 | Command events and lesson progress | Exercise loops in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1498BF892 | Sampling | All | P2 | Command events and lesson progress | Exercise sampling in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-51D3F5D2E | Drum programming | All | P1 | Command events and lesson progress | Exercise drum programming in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-B1E3626F4 | Finger drumming | All | P2 | Command events and lesson progress | Exercise finger drumming in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E6D7CD56A | Vocal chopping | Intermediate | P2 | Command events and lesson progress | Exercise vocal chopping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-39F75155F | Stem remixing | Intermediate | P2 | Command events and lesson progress | Exercise stem remixing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-45176ECDB | Build-ups and drops | All | P2 | Command events and lesson progress | Exercise build-ups and drops in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9B9AEA1BE | Set preparation | All | P2 | Command events and lesson progress | Exercise set preparation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4D64DE928 | Reading audience responses | All | P2 | Command events and lesson progress | Exercise reading audience responses in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-67C6EF637 | Live performance | All | P2 | Command events and lesson progress | Exercise live performance in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-21D8834D2 | Interactive onboarding | All | P1 | Command events and lesson progress | Exercise interactive onboarding in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-D99F4AA3C | Guided first mix | All | P1 | Shared transport, mixer and beatgrids | Start two decks, match tempo and phase, perform a manual handoff, and review timing, phrase and bass feedback. | IMPLEMENTED | A-to-B rehearsal with a known beatgrid. Review counts are saved locally, and Practice by ear shows measurements after the blend. |
| SK-COACH-DRILL-PATH | Beatmatching, phrase timing and EQ handoff drills | All | P1 | Deck transport, audible position, beatgrids and mixer controls | Verify manual matching across four beats, fader entry at a selected marker, and an ordered low-EQ handoff. Reopen to see the latest feedback and per-drill progress. | IMPLEMENTED | Local exercise feedback. An estimated phrase marker is preferred, with an explicitly labeled practice grid fallback. |
| SK-COACH-FINAL | Final DJ Coach mix challenge | All | P1 | Practice drills and manual deck and mixer controls | Score beatmatching, phrase timing and the low-EQ handoff in one live blend. Reload to recover the latest feedback and personal best. | IMPLEMENTED | One point per skill. Beat alignment is sampled at the check and during mixer actions. Scores are stored locally. |
| SK-COACH-HISTORY | Final challenge score history and drill recommendations | All | P1 | Final challenge scoring and local coach progress | Review the last 20 mixes with their per-skill results and open the suggested drill for the most frequently missed skill. Reload to confirm history and the suggestion persist. | IMPLEMENTED | Uses completed mixes with known skill outcomes. Keeps the all-time personal best and recovers the latest older score when available. |
| SK-COACH-RETAKE | Retake the final mix after a drill and compare results | All | P1 | Coach drill reviews and score history | Review a drill after completing a final mix, retake the challenge from that review, and compare the final score and skill outcomes with the previous mix. | IMPLEMENTED | Per-skill comparisons require known outcomes for both mixes. |
| SK-COACH-TIMELINE | Final mix review timeline | All | P1 | Audible deck positions, beatgrids, fader and low EQ | Review sampled phase drift, target, fader entry and detected bass swap with corrective feedback. Reopen the latest review after reload. | IMPLEMENTED | Samples playback while the fade is active. Uses Deck A’s beatgrid and does not estimate what happened between samples. |
| SK-COACH-REPLAY | Replay final mix trouble spots | All | P1 | Coach timeline and local master recording | Hear excerpts from the actual final fade at the widest sampled beat gap and a missed bass handoff without moving either deck. | IMPLEMENTED | Up to one minute of fade audio is kept in memory for the current review. Timings are approximate because the fade is sampled and the capture is encoded. |
| SK-COACH-REPLAY-POINT | Select and loop a review timeline excerpt | All | P1 | Coach timeline and local master recording | Click a recorded beat, replay its excerpt, loop the selection, and stop it without moving either deck. Select a beat with the keyboard as well. | IMPLEMENTED | Maps Deck A’s beat position to the sampled recording clock. The shaded interval shows the audio available in the current review. |
| SK-COACH-LOOP-RANGE | Editable review loop ranges | All | P1 | Coach timeline, sampled recording clock and replay | Drag a custom range, loop it, then move both boundaries through timeline handles or keyboard controls while it plays. | IMPLEMENTED | Updates the running replay source within the captured interval. Deck positions remain independent. |
| SK-COACH-BACKUP | Portable named loop backups and DJ Coach navigation | All | P1 | Saved loops, WAV audio and IndexedDB | Switch between Practice, Scores and Loops and verify the rehearsal count after reload. Export the library and restore names and audio in another profile. | IMPLEMENTED | Versioned .skloops file. Import verifies WAV headers and checksums and skips existing IDs in one transaction. |
| SK-COACH-LOOP-LIBRARY | Named review loops with audio and WAV download | All | P1 | Review loop ranges, replay and local IndexedDB | Name and save a selected range, reopen Smallkan, play or repeat it, and download the selected audio as WAV. | IMPLEMENTED | Stores up to 20 loops locally, with a 96 MiB library limit. Saved audio survives restart in the same app or browser profile. |
| SK-92C10DA4D | Control highlighting | Advanced | P2 | Command events and lesson progress | Exercise control highlighting in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-590B13E46 | Real-time explanations | All | P2 | Command events and lesson progress | Exercise real-time explanations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BAE607B1C | Practical exercises | All | P2 | Command events and lesson progress | Exercise practical exercises in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DB5FCD563 | Metronome | All | P2 | Command events and lesson progress | Exercise metronome in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Multi-bar shared-clock rhythm controls. Swing delays alternate sixteenths; click routes to master output. |
| SK-F784A64D7 | Beat-counting exercises | All | P2 | Command events and lesson progress | Exercise beat-counting exercises in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1DABE4862 | Manual beatmatching challenges | All | P2 | Command events and lesson progress | Exercise manual beatmatching challenges in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FD47EAD79 | Skill assessments | All | P2 | Command events and lesson progress | Exercise skill assessments in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-775348677 | Learning progress | Basic | P1 | Command events and lesson progress | Perform the relevant exercise with a local track and reopen the app to confirm saved progress. | IMPLEMENTED | Progress and settings are per local profile. |
| SK-3B7AF09D7 | Adaptive difficulty | All | P2 | Command events and lesson progress | Exercise adaptive difficulty in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-273A10544 | Practice history | Basic | P2 | Command events and lesson progress | Exercise practice history in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F3D2E6802 | Performance feedback | All | P2 | Command events and lesson progress | Exercise performance feedback in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-11F58B704 | Gradual reduction of AI guidance | All | P2 | Command events and lesson progress | Exercise gradual reduction of AI guidance in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 05 — Beat Lab

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-69C47AAB5 | 16 virtual performance pads | All | P1 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-3E14E458A | Multiple pad banks | All | P2 | Sampler and shared clock | Exercise multiple pad banks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7644DCF49 | Keyboard finger drumming | All | P1 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-538FD21F1 | Touchscreen triggering | All | P1 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-4A1012FC3 | Mouse triggering | All | P1 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-1215D44C2 | Optional MIDI triggering | All | P2 | Sampler and shared clock | Verify Note On mapping, velocity, and listener cleanup in Beat Lab. | IMPLEMENTED | Opt-in native Electron and Web MIDI. Notes 36–51 are defaults; MIDI Learn saves a custom note and channel per pad. |
| SK-E54189506 | Velocity support where available | All | P2 | Sampler and shared clock | Edit per-step levels and verify real gain/persistence | PARTIAL | Per-step velocity controls playback gain. MIDI Note On scales monitor gain. Polyphonic and channel aftertouch can raise the recorded step velocity while a MIDI pad is held. |
| SK-E2911BCD3 | Kick drums | All | P2 | Sampler and shared clock | Exercise kick drums in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D9207AFE9 | Snares | All | P2 | Sampler and shared clock | Exercise snares in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F92F35999 | Claps | All | P2 | Sampler and shared clock | Exercise claps in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8FCDAB401 | Hi-hats | All | P2 | Sampler and shared clock | Exercise hi-hats in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-55EF3F4B4 | Shakers | All | P2 | Sampler and shared clock | Exercise shakers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1020F86C7 | Percussion | All | P2 | Sampler and shared clock | Exercise percussion in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A4AC17DC2 | Dhol | All | P2 | Sampler and shared clock | Exercise dhol in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9124E9AEA | Bass samples | All | P2 | Sampler and shared clock | Exercise bass samples in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0FE757E43 | Synth samples | All | P2 | Sampler and shared clock | Exercise synth samples in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DA78FC1A7 | Vocal samples | All | P2 | Sampler and shared clock | Exercise vocal samples in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5F1FE6C16 | Risers | All | P2 | Sampler and shared clock | Exercise risers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DA085D35C | Impacts | All | P2 | Sampler and shared clock | Exercise impacts in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5BFEDF118 | Drum fills | All | P2 | Sampler and shared clock | Exercise drum fills in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CE8239E82 | Custom audio sample imports | All | P2 | Sampler and shared clock | Import a WAV onto a pad, reload, and play the assigned sound from a pad and the sequencer. | IMPLEMENTED | One local assignment per pad. Mono/stereo PCM or float WAV, up to 10 seconds and 8 MiB. |
| SK-8D65557C4 | Sample trimming | All | P2 | Sampler and shared clock | Save trim bounds, reload, and verify the playback buffer begins at the selected sample frame. | IMPLEMENTED | Non-destructive start/end trim. The original WAV is retained locally. |
| SK-1A47BEC97 | Sample slicing | All | P2 | Sampler and shared clock | Split a WAV on its waveform, assign two slices to different pads, and reload both assignments. | IMPLEMENTED | Up to 16 slices per source. Individual pad ranges persist and editing markers are temporary. |
| SK-C24630529 | One-shot and looping modes | All | P2 | Sampler and shared clock | Exercise one-shot and looping modes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D94AF5404 | 16-step sequencer | All | P1 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-3AB5E1F43 | 32 and 64-step expansion | All | P2 | Sampler and shared clock | Exercise 32 and 64-step expansion in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Multi-bar shared-clock rhythm controls. Swing delays alternate sixteenths; click routes to master output. |
| SK-7B510BA57 | Per-instrument volume | All | P1 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-49D92F754 | Mute and solo | All | P1 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-9901109F4 | Pattern switching | All | P2 | Sampler and shared clock | Queue a named pattern during playback and verify its first step lands at the next bar with the metronome still running. | IMPLEMENTED | Immediate load, a single queued switch, and bar-aligned switches in a saved arrangement. |
| SK-PATTERN-CHAIN | Pattern arrangement | All | P2 | Saved patterns and shared clock | Reload a layered arrangement, verify a loop wrap, and isolate a track during playback. | IMPLEMENTED | Up to four tracks, 24 entries per track, and 1–16 bars per entry. The longest track sets the duration. |
| SK-ARRANGEMENT-MIX | Arrangement track volume and pan | All | P2 | Saved patterns and shared clock | Verify stereo placement and live gain changes, then reload two arrangements with different mixes. | IMPLEMENTED | Stereo pan and 0–100% track volume. Save the live mix to retain volume and pan. |
| SK-ARRANGEMENT-AUTOMATION | Arrangement track automation | All | P2 | Track mixer and shared clock | Add, delete and drag points, undo and redo with buttons and shortcuts, then reload the edited arrangement. | IMPLEMENTED | Up to 64 points and 64 in-memory undo entries per track. A completed drag counts as one edit. |
| SK-C362B8CF7 | Pattern saving | All | P1 | Sampler and shared clock | Save two named patterns, reload the app, and verify load, update and delete. | IMPLEMENTED | Up to 24 named patterns per local app profile alongside the existing quick save. |
| SK-1D005B8FC | Master BPM synchronization | All | P1 | Sampler and shared clock | Exercise master BPM synchronization in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-5A646C167 | Quantization | All | P2 | Sampler and shared clock | Exercise quantization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4986D95AA | Swing | All | P2 | Sampler and shared clock | Exercise swing in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Multi-bar shared-clock rhythm controls. Swing delays alternate sixteenths; click routes to master output. |
| SK-0913A30EF | Groove controls | All | P2 | Sampler and shared clock | Exercise groove controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7E7AA621E | Note repeat | All | P2 | Sampler and shared clock | Exercise note repeat in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1AE30FAB3 | Live beat recording | All | P2 | Sampler and shared clock | Exercise live beat recording in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5B1218058 | Overdubbing | All | P2 | Sampler and shared clock | Exercise overdubbing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FC154A6B2 | Live looping | All | P2 | Sampler and shared clock | Exercise live looping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CE3D63C3C | AI beat generation | All | P1 | Sampler and shared clock | Exercise aI beat generation in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-C36E2A9D8 | MIDI import/export | All | P2 | Sampler and shared clock | Import a drum clip and export a layered arrangement with separate tracks and verified note timing. | IMPLEMENTED | Pattern import supports up to four bars in 4/4 on channel 10. Type 1 arrangement export writes one pass. |
| SK-D03058CFD | Drum synthesis | All | P1 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-F3D4948AC | Custom basslines | All | P2 | Sampler and shared clock | Exercise custom basslines in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-32132A6DC | Virtual musical keyboard | All | P2 | Sampler and shared clock | Exercise virtual musical keyboard in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8EE52348B | Scale lock | All | P2 | Sampler and shared clock | Exercise scale lock in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B973CDD84 | House | All | P1 | Sampler and shared clock | Select the genre in Beat Lab, inspect or change its steps and play the pattern. | IMPLEMENTED | Original one-bar preset. |
| SK-2811B755A | Techno | All | P1 | Sampler and shared clock | Select the genre in Beat Lab, inspect or change its steps and play the pattern. | IMPLEMENTED | Original one-bar preset. |
| SK-C121E9D0D | EDM | All | P1 | Sampler and shared clock | Select the genre in Beat Lab, inspect or change its steps and play the pattern. | IMPLEMENTED | Original one-bar preset. |
| SK-97C26C6BE | Hip-hop | All | P1 | Sampler and shared clock | Select the genre in Beat Lab, inspect or change its steps and play the pattern. | IMPLEMENTED | Original one-bar preset. |
| SK-7F5CBB31B | Trap | All | P1 | Sampler and shared clock | Select the genre in Beat Lab, inspect or change its steps and play the pattern. | IMPLEMENTED | Original one-bar preset. |
| SK-2DE35D3AF | Afro House | All | P1 | Sampler and shared clock | Select the genre in Beat Lab, inspect or change its steps and play the pattern. | IMPLEMENTED | Original one-bar preset. |
| SK-3B8BCDB66 | Drum and Bass | All | P1 | Sampler and shared clock | Select the genre in Beat Lab, inspect or change its steps and play the pattern. | IMPLEMENTED | Original one-bar preset. |
| SK-CF1EDDD02 | Punjabi fusion | All | P1 | Sampler and shared clock | Select the genre in Beat Lab, inspect or change its steps and play the pattern. | IMPLEMENTED | Original one-bar preset. |
| SK-0935344FA | Bollywood-inspired dance music | All | P1 | Sampler and shared clock | Select the genre in Beat Lab, inspect or change its steps and play the pattern. | IMPLEMENTED | Original one-bar preset. |
| SK-FC099A9F4 | UK Garage | All | P1 | Sampler and shared clock | Select the genre in Beat Lab, inspect or change its steps and play the pattern. | IMPLEMENTED | Original one-bar preset. |

## Module 06 — Remix Lab

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-CFFC0B390 | Vocal isolation | All | P2 | Local application state | Exercise vocal isolation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C157FBAFC | Instrumental isolation | All | P2 | Local application state | Exercise instrumental isolation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-93ED36FDE | Four-stem separation | Intermediate | P2 | Local application state | Exercise four-stem separation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0E5A2996C | Vocals, drums, bass and other instruments | All | P2 | Local application state | Exercise vocals, drums, bass and other instruments in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8C5DCFA61 | Stem volume controls | Intermediate | P2 | Local application state | Exercise stem volume controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-86AAD8F47 | Stem mute and solo | Intermediate | P2 | Local application state | Exercise stem mute and solo in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9B3DA0CC2 | Vocal chopping | Intermediate | P2 | Local application state | Exercise vocal chopping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-AB23CCC91 | Automatic vocal slicing | All | P2 | Local application state | Exercise automatic vocal slicing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D51F87CA4 | Pitch-mapped samples | All | P2 | Local application state | Exercise pitch-mapped samples in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C527A70E1 | Time stretching | All | P2 | Local application state | Exercise time stretching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F4993D0C8 | Pitch shifting | All | P2 | Local application state | Exercise pitch shifting in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4F1751FD5 | Replace original drums | All | P2 | Local application state | Exercise replace original drums in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-550B23B84 | Add custom rhythms | All | P2 | Local application state | Exercise add custom rhythms in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-91CD226F0 | Add new basslines | All | P2 | Local application state | Exercise add new basslines in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DC39CA139 | Add melodic layers | All | P2 | Local application state | Exercise add melodic layers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-000FDF422 | Mashup discovery | Intermediate | P2 | Local application state | Exercise mashup discovery in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CCD70703D | Combine vocals and instrumentals | All | P2 | Local application state | Exercise combine vocals and instrumentals in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5256AF472 | Genre transformation | All | P2 | Local application state | Exercise genre transformation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7E673E274 | Extend intros and outros | All | P2 | Local application state | Exercise extend intros and outros in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7E7E64A06 | Shorten breakdowns | All | P2 | Local application state | Exercise shorten breakdowns in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C333F78F6 | Song restructuring | All | P2 | Local application state | Exercise song restructuring in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-45663358B | Live remix mode | Intermediate | P2 | Local application state | Exercise live remix mode in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8EC3032E3 | Original versus remix comparison | Intermediate | P2 | Local application state | Exercise original versus remix comparison in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D636BA592 | Editable remix projects | Intermediate | P2 | Local application state | Exercise editable remix projects in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D44B3EC14 | Multitrack arrangement | Advanced | P2 | Local application state | Verify synchronized layering, independent mute/solo, and saved track order. | PARTIAL | Beat Lab layers saved patterns with a shared clock and live track mute/solo. The Remix Lab stem timeline remains planned. |
| SK-683FD3475 | Authorized audio export | All | P2 | Local application state | Exercise authorized audio export in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 07 — FX Studio

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-28CF9E486 | Echo | All | P1 | Audio graph and transport | Apply the effect or start recording and inspect a decoded master capture. | IMPLEMENTED | Master mix export uses the runtime MediaRecorder codec. |
| SK-D0FE4424B | Delay | All | P1 | Audio graph and transport | Apply the effect or start recording and inspect a decoded master capture. | IMPLEMENTED | Master mix export uses the runtime MediaRecorder codec. |
| SK-4ECE0F09D | Ping-pong delay | All | P2 | Audio graph and transport | Exercise ping-pong delay in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E5B153216 | Reverb | All | P1 | Audio graph and transport | Apply the effect or start recording and inspect a decoded master capture. | IMPLEMENTED | Master mix export uses the runtime MediaRecorder codec. |
| SK-EB8AF7EC4 | High-pass filter | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-A633BFF76 | Low-pass filter | All | P1 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-83078B876 | Resonance | All | P2 | Audio graph and transport | Exercise resonance in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-044D1EC13 | Flanger | All | P2 | Audio graph and transport | Exercise flanger in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-08A007139 | Phaser | All | P2 | Audio graph and transport | Exercise phaser in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6E6DA1391 | Distortion | All | P2 | Audio graph and transport | Exercise distortion in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BA00BF3A7 | Saturation | All | P2 | Audio graph and transport | Exercise saturation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5A2BF36C8 | Beat repeat | All | P2 | Audio graph and transport | Exercise beat repeat in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1E18210A7 | Stutter | All | P2 | Audio graph and transport | Exercise stutter in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C1D717B68 | Compression | All | P2 | Audio graph and transport | Exercise compression in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-03AAC6D5C | Limiting | All | P2 | Audio graph and transport | Exercise limiting in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1A78625EC | Effect dry/wet controls | All | P2 | Audio graph and transport | Exercise effect dry/wet controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-331F8444D | Effect intensity | All | P2 | Audio graph and transport | Exercise effect intensity in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1C01A3FE2 | Effect chaining | All | P2 | Audio graph and transport | Exercise effect chaining in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3D92F2AFF | Parallel processing | All | P2 | Audio graph and transport | Exercise parallel processing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FD9D6D0DA | Virtual XY pad | All | P2 | Audio graph and transport | Exercise virtual XY pad in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9FA228E1B | Effect presets | All | P2 | Audio graph and transport | Exercise effect presets in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-638CF6A99 | Parameter automation | All | P2 | Audio graph and transport | Set and reload bar automation for track volume and pan. | PARTIAL | Beat Lab track automation supports Step and Linear modes. FX parameter automation remains planned. |
| SK-B6D0473BA | Custom effect routing | Advanced | P2 | Audio graph and transport | Exercise custom effect routing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-39414AB6E | Future VST/AU support | All | P2 | Audio graph and transport | Exercise future VST/AU support in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5D6BEFA5C | Smooth Mix | All | P2 | Audio graph and transport | Exercise smooth Mix in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3F604ABBC | Bass Swap | All | P2 | Audio graph and transport | Exercise bass Swap in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4453EA38B | Festival Drop | All | P2 | Audio graph and transport | Exercise festival Drop in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0869199B8 | Build-up | All | P2 | Audio graph and transport | Exercise build-up in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B76E6EFBB | Echo Out | All | P2 | Audio graph and transport | Exercise echo Out in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E8D0EF3D4 | Energy Boost | All | P2 | Audio graph and transport | Exercise energy Boost in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3E2A6B192 | Vocal Focus | All | P2 | Audio graph and transport | Exercise vocal Focus in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4652DDD31 | Genre Switch | All | P2 | Audio graph and transport | Exercise genre Switch in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A79AD3532 | Emergency Exit | All | P2 | Audio graph and transport | Exercise emergency Exit in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 08 — Performance Studio

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-7D044C4ED | DJ set planning | All | P2 | Local application state | Exercise dJ set planning in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D075CE7D4 | Event-based AI set generation | All | P2 | Local application state | Exercise event-based AI set generation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-22D63BB9B | Track queue | All | P2 | Local application state | Exercise track queue in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Up to 500 entries; manual load or opt-in natural-end progression on one deck. Exact-head consumption, cancellation guards and restart-off behavior. |
| SK-4492C3A06 | Performance timer | All | P2 | Local application state | Exercise performance timer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-74AE463A7 | Energy flow visualization | All | P2 | Local application state | Exercise energy flow visualization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-74DF82AB8 | Recently played tracks | All | P2 | Local application state | Exercise recently played tracks in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Latest explicit start per distinct track, bounded to 100; deck and local timestamp persist across restart. |
| SK-968A04472 | Duplicate-track prevention | All | P2 | Local application state | Exercise duplicate-track prevention in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-79CB0D409 | Alternative musical paths | Advanced | P2 | Local application state | Exercise alternative musical paths in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DE2A38B15 | Emergency backup tracks | All | P2 | Local application state | Exercise emergency backup tracks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BF3E3D91C | Live clip launching | All | P2 | Local application state | Exercise live clip launching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9A415AD3C | Performance scene launching | All | P2 | Local application state | Exercise performance scene launching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-18B8E6BAD | Multilayer scenes | All | P2 | Local application state | Exercise multilayer scenes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A86AED5AE | Live looping | All | P2 | Local application state | Exercise live looping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FDABC9C53 | Microphone recording | All | P2 | Local application state | Exercise microphone recording in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DE0F41CEF | Live voice sampling | All | P2 | Local application state | Exercise live voice sampling in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6C36C1AD0 | Audience song requests | All | P2 | Local application state | Exercise audience song requests in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-146B0ABF4 | QR-code request system | Intermediate | P2 | Local application state | Exercise qR-code request system in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A00693AAB | Intelligent request prioritization | All | P2 | Local application state | Exercise intelligent request prioritization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-63D1C0002 | Custom performance layouts | All | P2 | Local application state | Exercise custom performance layouts in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-61C94AB8D | Fullscreen mode | All | P2 | Local application state | Exercise fullscreen mode in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-013000A3C | Multiple display support | All | P2 | Local application state | Exercise multiple display support in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-63E68710B | Local-network collaboration | All | P2 | Local application state | Exercise local-network collaboration in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-43BDD36E1 | Shared musical clock | All | P2 | Local application state | Exercise shared musical clock in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2268A6E55 | Back-to-back DJ sessions | All | P2 | Local application state | Exercise back-to-back DJ sessions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 09 — Controller Hub

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-81A5EA38F | Laptop keyboard | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-7748F39F4 | Mouse | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-2FF52A026 | Trackpad | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-831E1D947 | Touchscreen | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-1BEE847EB | Smartphone | All | P2 | Local application state | Exercise smartphone in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-807287128 | Tablet | All | P2 | Local application state | Exercise tablet in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CD06E1B23 | Optional MIDI controllers | All | P2 | Local application state | Exercise optional MIDI controllers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-419467934 | Optional professional DJ equipment | All | P2 | Local application state | Exercise optional professional DJ equipment in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9DD6174F1 | Custom keyboard mappings | All | P2 | Local application state | Exercise custom keyboard mappings in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4D6B6882D | Virtual faders | All | P2 | Local application state | Exercise virtual faders in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9378ECF2A | Virtual knobs | All | P2 | Local application state | Exercise virtual knobs in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D675C6779 | Virtual jog wheels | All | P2 | Local application state | Exercise virtual jog wheels in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D39EC0A06 | Virtual performance pads | All | P2 | Local application state | Exercise virtual performance pads in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4C4BA46F1 | Virtual XY controls | All | P2 | Local application state | Exercise virtual XY controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-54C9849C0 | Multiple keyboard performance layouts | All | P2 | Local application state | Exercise multiple keyboard performance layouts in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E63313F88 | Trackpad gestures | All | P2 | Local application state | Exercise trackpad gestures in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-303E17001 | Smart macros | All | P2 | Local application state | Exercise smart macros in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EDBA92332 | Mobile touchscreen controller | All | P2 | Local application state | Exercise mobile touchscreen controller in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6C7F071C6 | QR-code pairing | All | P2 | Local application state | Exercise qR-code pairing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7BF302679 | Local WebSocket communication | All | P2 | Local application state | Exercise local WebSocket communication in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F931C8386 | MIDI discovery | All | P2 | Local application state | Exercise mIDI discovery in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B71C95B5C | MIDI Learn | All | P2 | Local application state | Learn pad or transport notes and crossfader CC, then verify the controller profile after reload. | IMPLEMENTED | Native Electron and Web MIDI. Both decks learn Play, Cue, Sync, hot cues and loop toggle via Note On. Volume, three-band EQ and crossfader learn absolute 7-bit CC. Learning consumes the activating message. |
| SK-6F94269BF | MIDI mapping | All | P2 | Local application state | Verify saved pad binding precedence, invalid-data fallback and per-pad reset. | IMPLEMENTED | One learned note and channel per pad, saved per controller with a shared Default fallback. Portable JSON import/export transfers pad, deck and mixer mappings to the selected profile. Legacy pad-only files preserve deck and mixer mappings. |
| SK-4CCBB6F29 | Multiple connected controllers | All | P2 | Local application state | Exercise multiple connected controllers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-59F7F3232 | Future HID integration | All | P2 | Local application state | Exercise future HID integration in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8F14CD650 | Device disconnection recovery | All | P2 | Local application state | Exercise device disconnection recovery in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 10 — Recording Studio

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-C23E05CF5 | Master output recording | All | P1 | Audio graph and transport | Apply the effect or start recording and inspect a decoded master capture. | IMPLEMENTED | Master mix export uses the runtime MediaRecorder codec. |
| SK-FFB71496A | Recording pause and resume | All | P2 | Audio graph and transport | Exercise recording pause and resume in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-93C730229 | Recording export | All | P1 | Audio graph and transport | Apply the effect or start recording and inspect a decoded master capture. | IMPLEMENTED | Master mix export uses the runtime MediaRecorder codec. |
| SK-463509D26 | Automatic tracklists | All | P2 | Audio graph and transport | Exercise automatic tracklists in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-59AAD688F | Timestamped transitions | All | P2 | Audio graph and transport | Exercise timestamped transitions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C74DE00AA | Multitrack recording | Advanced | P2 | Audio graph and transport | Exercise multitrack recording in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A65612CE2 | Independent deck recording | All | P2 | Audio graph and transport | Exercise independent deck recording in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3447BD996 | Separate beat and sample recording | All | P2 | Audio graph and transport | Exercise separate beat and sample recording in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0AD0AFC86 | Performance event logs | All | P2 | Audio graph and transport | Exercise performance event logs in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-740EBB0AA | Session replay | All | P2 | Audio graph and transport | Exercise session replay in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5250B2471 | Retrospective capture | All | P2 | Audio graph and transport | Exercise retrospective capture in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-90B458955 | Rolling recording buffer | All | P2 | Audio graph and transport | Exercise rolling recording buffer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-69B6A523B | AI highlight detection | All | P2 | Audio graph and transport | Exercise aI highlight detection in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6B4564558 | Short-form content creation | All | P2 | Audio graph and transport | Exercise short-form content creation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D7C39FD7B | Remix export | Intermediate | P2 | Audio graph and transport | Exercise remix export in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-AA0CFAC12 | Editable project export | All | P2 | Audio graph and transport | Exercise editable project export in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-83E5182D2 | Audio-video capture | All | P2 | Audio graph and transport | Exercise audio-video capture in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 11 — Visual Studio

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-F79922CBA | Audio-reactive visualizer | All | P2 | Local application state | Exercise audio-reactive visualizer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-56BB4503A | Frequency-reactive graphics | All | P2 | Local application state | Exercise frequency-reactive graphics in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B49F00C57 | Beat-synchronized animations | All | P2 | Local application state | Exercise beat-synchronized animations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-81D7C88E2 | Fullscreen visuals | All | P2 | Local application state | Exercise fullscreen visuals in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-510373F19 | Visual scenes | All | P2 | Local application state | Exercise visual scenes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E26F2ABC7 | Video mixing | All | P2 | Local application state | Exercise video mixing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5EBA81F32 | Custom stage backgrounds | All | P2 | Local application state | Exercise custom stage backgrounds in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F3F43FF4A | Projection mapping | All | P2 | Local application state | Exercise projection mapping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-570D959E4 | DMX lighting | Advanced | P2 | Local application state | Exercise dMX lighting in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1A7646CAD | Art-Net | All | P2 | Local application state | Exercise art-Net in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-AE6504288 | OSC | All | P2 | Local application state | Exercise oSC in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7179CB218 | AI visual recommendations | All | P2 | Local application state | Exercise aI visual recommendations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-637FFB1BE | Stage lighting synchronization | Advanced | P2 | Local application state | Exercise stage lighting synchronization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 12 — Analytics Studio

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-7655063D3 | Session history | All | P2 | Local application state | Exercise session history in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5DA2D938A | Beat alignment evaluation | All | P2 | Local application state | Exercise beat alignment evaluation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2854BD586 | Phrase alignment evaluation | All | P2 | Local application state | Exercise phrase alignment evaluation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9255888A8 | Loudness consistency | All | P2 | Local application state | Exercise loudness consistency in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F9D7586C1 | Clipping analysis | All | P2 | Local application state | Exercise clipping analysis in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-00A1CA699 | Transition evaluation | All | P2 | Local application state | Exercise transition evaluation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C8EE2FFA9 | Harmonic compatibility analysis | All | P2 | Local application state | Exercise harmonic compatibility analysis in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-763FF9151 | Set energy visualization | All | P2 | Local application state | Exercise set energy visualization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7FBF1558E | Frequently played tracks | All | P2 | Local application state | Exercise frequently played tracks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2744A57F5 | Saved successful transitions | All | P2 | Local application state | Exercise saved successful transitions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2AD17F5F1 | Personalized feedback | All | P2 | Local application state | Exercise personalized feedback in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1B61773E0 | Learning progress | Basic | P1 | Local application state | Perform the relevant exercise with a local track and reopen the app to confirm saved progress. | IMPLEMENTED | Progress and settings are per local profile. |
| SK-3077239BF | Skill tracking | All | P2 | Local application state | Exercise skill tracking in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-992C14F21 | Practice history | Basic | P2 | Local application state | Exercise practice history in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6AF24891E | Performance replay | All | P2 | Local application state | Exercise performance replay in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-97D732153 | AI coaching | All | P2 | Local application state | Exercise aI coaching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Module 13 — Performance Guardian

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-4BC074475 | Offline playback | All | P1 | Local application state | Perform the relevant exercise with a local track and reopen the app to confirm saved progress. | IMPLEMENTED | Progress and settings are per local profile. |
| SK-1D400CBDE | Automatic project saving | All | P1 | Local application state | Exercise automatic project saving in its target workflow and verify the outcome after repeat use. | PARTIAL | Local master controls, measured master level and compressor limiting. Session restores deck IDs and selected settings. Full routing and performance snapshots remain open. |
| SK-AB5A35964 | Session recovery | All | P1 | Local application state | Exercise session recovery in its target workflow and verify the outcome after repeat use. | PARTIAL | Local master controls, measured master level and compressor limiting. Session restores deck IDs and selected settings. Full routing and performance snapshots remain open. |
| SK-E78904D64 | Crash recovery | All | P1 | Local application state | Exercise crash recovery in its target workflow and verify the outcome after repeat use. | PARTIAL | Local master controls, measured master level and compressor limiting. Session restores deck IDs and selected settings. Full routing and performance snapshots remain open. |
| SK-35F09DCBA | Safe gain staging | All | P2 | Local application state | Exercise safe gain staging in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8BBCE1E12 | Clipping protection | All | P1 | Local application state | Exercise clipping protection in its target workflow and verify the outcome after repeat use. | PARTIAL | Local master controls, measured master level and compressor limiting. Session restores deck IDs and selected settings. Full routing and performance snapshots remain open. |
| SK-81B36C0F4 | Audio dropout detection | All | P2 | Local application state | Exercise audio dropout detection in its target workflow and verify the outcome after repeat use. | PARTIAL | Context, audio-clock and sequencer deadline diagnostics. Native device underruns and listening verification remain planned. |
| SK-50ABA4C1E | CPU and memory monitoring | All | P2 | Local application state | Exercise cPU and memory monitoring in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-47EA8AE10 | Background processing throttling | All | P2 | Local application state | Exercise background processing throttling in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DC77EE48F | Missing-file warnings | All | P2 | Local application state | Exercise missing-file warnings in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F0B07CAA2 | Emergency loops | All | P2 | Local application state | Exercise emergency loops in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-12E8FFB8D | Backup track queues | All | P2 | Local application state | Exercise backup track queues in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-728136A64 | Safe transition recovery | All | P2 | Local application state | Exercise safe transition recovery in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DA139F071 | AI bypass switch | All | P2 | Local application state | Exercise aI bypass switch in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8CB960F2B | Performance lock | All | P2 | Local application state | Exercise performance lock in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CE48D3C9B | Undo and redo where applicable | All | P2 | Local application state | Exercise undo and redo where applicable in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6AFB3141D | Non-destructive editing | All | P1 | Local application state | Exercise non-destructive editing in its target workflow and verify the outcome after repeat use. | PARTIAL | Local metadata, protected original media and implemented adapters. Job cancellation/retry, external cover extraction and expanded indexes remain open. |
| SK-3217CA090 | Audio device diagnostics | All | P2 | Local application state | Exercise audio device diagnostics in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-78F59A88F | Pre-performance checks | All | P2 | Local application state | Exercise pre-performance checks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1151DF41B | Controller disconnection recovery | All | P2 | Local application state | Exercise controller disconnection recovery in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DDD5920F6 | Network failure handling | All | P2 | Local application state | Exercise network failure handling in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CFA77F4D8 | Graceful degradation | All | P2 | Local application state | Exercise graceful degradation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 6.1 Initial application stack

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-B774906C1 | Electron for the cross-platform desktop application | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-DEB6F9328 | React for interactive UI components | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-22D746DDB | TypeScript with strict typing | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-880146226 | Vite for frontend development and builds | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-BA9775A2E | Tailwind CSS or a maintainable equivalent | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | Maintainable local CSS. |
| SK-CAD502AB7 | Zustand for application state management | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-09C32A804 | Canvas for high-performance waveform rendering | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-C76EFFFB9 | Lucide icons | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-85DCCB4A4 | Web Audio API for the initial audio engine | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-7419AF3B5 | AudioWorklet for appropriate custom audio processing | All | P2 | Local application state | Exercise audioWorklet for appropriate custom audio processing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4EDBF56AA | SQLite for local persistence | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-91F737FDB | SQLite FTS5 for music library search | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-4D1CE1105 | Python for background audio analysis | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-8B3856949 | NumPy and SciPy for signal processing | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-6C6CB2A49 | Librosa for initial music analysis | All | P2 | Local application state | Exercise librosa for initial music analysis in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7D09C96A3 | Vitest for TypeScript unit tests | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-9FD2AB09D | Playwright for appropriate integration tests | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |
| SK-8E2584B75 | pytest for Python tests | All | P1 | Local application state | Build the locked workstation and exercise its normal desktop entry point. | IMPLEMENTED | See README for the installed versions and local alternatives. |

## 6.2 Professional audio architecture

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-3D1D332B5 | C++20 | All | P2 | Audio graph and transport | Exercise c++20 in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-515936BBE | JUCE, subject to licensing review | All | P2 | Audio graph and transport | Exercise jUCE, subject to licensing review in its target workflow and verify the outcome after repeat use. | RESEARCH_REQUIRED | Rights, device capability or independent evaluation required. |
| SK-3031392F4 | Native audio device management | Advanced | P2 | Audio graph and transport | Exercise native audio device management in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9501B7876 | Native MIDI integration | Advanced | P2 | Audio graph and transport | Exercise native MIDI integration in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-371AC32F1 | Lock-free or otherwise real-time-safe bounded command queues | All | P2 | Audio graph and transport | Exercise lock-free or otherwise real-time-safe bounded command queues in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B02E5DB14 | Preallocated audio buffers | All | P2 | Audio graph and transport | Exercise preallocated audio buffers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-05BCE0FA0 | Native DSP | Advanced | P2 | Audio graph and transport | Exercise native DSP in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-823D4F92B | Native audio routing | Advanced | P2 | Audio graph and transport | Exercise native audio routing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9CD2F7401 | High-quality time stretching | All | P2 | Audio graph and transport | Exercise high-quality time stretching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2D0E47C75 | Independent native audio processing | Advanced | P2 | Audio graph and transport | Exercise independent native audio processing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 6.3 AI stack

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-27A50B8E1 | Python | All | P2 | Authorized audio and track features | Exercise python in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2E0F35C1D | NumPy | All | P2 | Authorized audio and track features | Exercise numPy in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F36A30A81 | SciPy | All | P2 | Authorized audio and track features | Exercise sciPy in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CD512C7CE | Librosa | All | P2 | Authorized audio and track features | Exercise librosa in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F0E06B976 | Scikit-learn | All | P2 | Authorized audio and track features | Exercise scikit-learn in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CBAFFD781 | PyTorch | All | P2 | Authorized audio and track features | Exercise pyTorch in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-739662C4B | ONNX Runtime | All | P2 | Authorized audio and track features | Exercise oNNX Runtime in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2B99E236D | Optional FAISS for larger vector indexes | All | P2 | Authorized audio and track features | Exercise optional FAISS for larger vector indexes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-868DA8C9A | Evaluated stem separation models such as Demucs | Intermediate | P2 | Authorized audio and track features | Exercise evaluated stem separation models such as Demucs in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E9052CF97 | Evaluated music classification and embedding models | All | P2 | Authorized audio and track features | Exercise evaluated music classification and embedding models in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8FC83FA88 | Optional local speech recognition | All | P2 | Authorized audio and track features | Exercise optional local speech recognition in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D67CE8DB7 | Optional LLM provider abstraction | All | P2 | Authorized audio and track features | Exercise optional LLM provider abstraction in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 6.4 Future scalable backend

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-2986EBCF5 | Java | All | P2 | Storage schema and permissions | Exercise java in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B9F5A9602 | Spring Boot | All | P2 | Storage schema and permissions | Exercise spring Boot in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2C0DA618D | Spring Security | All | P2 | Storage schema and permissions | Exercise spring Security in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-78B91EE01 | OAuth/OIDC | All | P2 | Storage schema and permissions | Exercise oAuth/OIDC in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-34D0FF197 | PostgreSQL | All | P2 | Storage schema and permissions | Exercise postgreSQL in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5C3F80424 | pgvector when vector search is required | All | P2 | Storage schema and permissions | Exercise pgvector when vector search is required in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B256F63D6 | Redis when distributed caching is needed | All | P2 | Storage schema and permissions | Exercise redis when distributed caching is needed in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F2CED1185 | REST APIs | All | P2 | Storage schema and permissions | Exercise rEST APIs in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-80A7ABF53 | WebSocket | All | P2 | Storage schema and permissions | Exercise webSocket in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1BA982EBD | Docker | All | P2 | Storage schema and permissions | Exercise docker in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-492790F86 | AWS ECS or equivalent managed containers | All | P2 | Storage schema and permissions | Exercise aWS ECS or equivalent managed containers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-059E16DD6 | Amazon S3 for authorized cloud assets | All | P2 | Storage schema and permissions | Exercise amazon S3 for authorized cloud assets in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-939453099 | Amazon SQS for background jobs | All | P2 | Storage schema and permissions | Exercise amazon SQS for background jobs in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-135534D61 | AWS RDS | All | P2 | Storage schema and permissions | Exercise aWS RDS in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6D02003D6 | CloudFront where appropriate | All | P2 | Storage schema and permissions | Exercise cloudFront where appropriate in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E2F118034 | OpenTelemetry | All | P2 | Storage schema and permissions | Exercise openTelemetry in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BD025C814 | Prometheus | All | P2 | Storage schema and permissions | Exercise prometheus in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C10F0D92A | Grafana | All | P2 | Storage schema and permissions | Exercise grafana in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0A8A8B6B1 | GitHub Actions | All | P2 | GitHub-hosted runners and versioned workflows | Verify push and PR checks and build desktop installers through a manual or tagged release run | IMPLEMENTED | CI runs build, lint, Vitest, Python DSP and Playwright. The release workflow produces preview installers and drafts releases for version tags. Signing and notarization remain future work. |
| SK-51344B342 | Terraform when infrastructure becomes necessary | All | P2 | Storage schema and permissions | Exercise terraform when infrastructure becomes necessary in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 6.5 Mobile controller

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-E602EF03C | React-based PWA | All | P2 | Local application state | Exercise react-based PWA in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2BA56CDE2 | Local WebSocket communication | All | P2 | Local application state | Exercise local WebSocket communication in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-67F20F05C | Authenticated device pairing | All | P2 | Local application state | Exercise authenticated device pairing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E912582AE | QR-code connection | All | P2 | Local application state | Exercise qR-code connection in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7B560B26B | Responsive touch controls | All | P2 | Local application state | Exercise responsive touch controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D971545FB | Configurable performance layouts | All | P2 | Local application state | Exercise configurable performance layouts in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Local machine

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-EB9199627 | Keyboard | All | P1 | Local application state | Exercise keyboard in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-6CB9E6E6B | Mouse | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-865EE097E | Touchscreen | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-198ACB2A3 | Mobile controller | All | P2 | Local application state | Exercise mobile controller in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-ED0F94A8D | MIDI/HID | All | P2 | Local application state | Exercise mIDI/HID in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B7E8124B5 | AI-approved actions | All | P2 | Local application state | Exercise aI-approved actions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7AD6F09DA | Audio Engine | All | P2 | Local application state | Exercise audio Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-33C7DA6F5 | Mixer Engine | All | P2 | Local application state | Exercise mixer Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9531777DC | Beat Engine | All | P2 | Local application state | Exercise beat Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-318938547 | Effects Engine | All | P2 | Local application state | Exercise effects Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-53F31AB1E | Remix Engine | Intermediate | P2 | Local application state | Exercise remix Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9E34746CB | Music Library Engine | All | P2 | Local application state | Exercise music Library Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2C493AFAD | AI Orchestrator | All | P2 | Local application state | Exercise aI Orchestrator in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2D31743A9 | Learning Engine | Basic | P2 | Local application state | Exercise learning Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4508EA1AE | Recording Engine | All | P2 | Local application state | Exercise recording Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F56748EFC | Controller Engine | All | P2 | Local application state | Exercise controller Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BC560FCE2 | Performance Engine | All | P2 | Local application state | Exercise performance Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1F2C6ED8A | Visual Engine | All | P2 | Local application state | Exercise visual Engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9ACB444F7 | SQLite | All | P1 | Local application state | Exercise the fixed preload library API in Electron and check database-backed import and lookup. | IMPLEMENTED | Desktop build. |
| SK-53421CB94 | Local filesystem | Intermediate | P1 | Local application state | Exercise local filesystem in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-8ECD8A42C | Waveform cache | All | P2 | Local application state | Exercise waveform cache in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0F202B1F3 | Audio feature cache | All | P2 | Local application state | Exercise audio feature cache in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2BF860A5A | Stem cache | Intermediate | P2 | Local application state | Exercise stem cache in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EBFEC4AE0 | Background worker queue | All | P2 | Local application state | Exercise background worker queue in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FF18AF417 | Session persistence | All | P2 | Local application state | Exercise session persistence in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A30C7EB76 | Secure IPC | All | P1 | Local application state | Exercise secure IPC in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |

## Optional cloud infrastructure

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-E55C30CD6 | PostgreSQL | All | P2 | Storage schema and permissions | Exercise postgreSQL in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8A5AC8954 | Redis | All | P2 | Storage schema and permissions | Exercise redis in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A7229B21F | S3 | All | P2 | Storage schema and permissions | Exercise s3 in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A3978E15F | SQS | All | P2 | Storage schema and permissions | Exercise sQS in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-50EBC55ED | CPU inference workers | All | P2 | Storage schema and permissions | Exercise cPU inference workers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A6CC8A6D3 | GPU inference workers | All | P2 | Storage schema and permissions | Exercise gPU inference workers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-AC2EA5B18 | Monitoring infrastructure | All | P2 | Storage schema and permissions | Exercise monitoring infrastructure in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 8.2 Master musical clock

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-C40BA7CCE | Master tempo | All | P2 | Local application state | Exercise master tempo in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-765AA771A | Beat position | All | P2 | Local application state | Exercise beat position in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-53255F0B0 | Bar position | All | P2 | Local application state | Exercise bar position in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6DE78F166 | Musical phase | All | P2 | Local application state | Exercise musical phase in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-12164AE8B | Quantization | All | P2 | Local application state | Exercise quantization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DE528569F | Loop scheduling | All | P2 | Local application state | Exercise loop scheduling in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E5ACCFA38 | Sequencer timing | All | P2 | Local application state | Exercise sequencer timing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-92C762D63 | Scheduled transitions | All | P2 | Local application state | Exercise scheduled transitions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F750AEBA0 | Tempo changes | All | P2 | Local application state | Exercise tempo changes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-91C5678B9 | Scene launching | All | P2 | Local application state | Exercise scene launching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 8.4 Real-time constraints

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-97061BDB0 | Database queries | All | P2 | Audio graph and transport | Exercise database queries in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-96070FD8D | Network requests | All | P2 | Audio graph and transport | Exercise network requests in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-12A2BF707 | LLM inference | All | P2 | Audio graph and transport | Exercise lLM inference in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2F978805F | File decoding | All | P2 | Audio graph and transport | Exercise file decoding in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A639EB1FD | Heavy model inference | All | P2 | Audio graph and transport | Exercise heavy model inference in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BABD03B12 | Blocking locks | All | P2 | Audio graph and transport | Exercise blocking locks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-74F887841 | Unbounded memory allocation | All | P2 | Audio graph and transport | Exercise unbounded memory allocation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-99BCB8ECB | Expensive logging | All | P2 | Audio graph and transport | Exercise expensive logging in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-50D5147A4 | Arbitrary UI state updates | All | P2 | Audio graph and transport | Exercise arbitrary UI state updates in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 9. Event-driven command architecture

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-4B11F8220 | Receive | All | P2 | Local application state | Exercise receive in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-63C9C5F1C | Validate | All | P2 | Local application state | Exercise validate in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6EAB234AC | Authorize | All | P2 | Local application state | Exercise authorize in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D5AAA7DED | Resolve target | All | P2 | Local application state | Exercise resolve target in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DD5764956 | Schedule or execute | All | P2 | Local application state | Exercise schedule or execute in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-76A43B5CE | Emit execution result | All | P2 | Local application state | Exercise emit execution result in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-36ED68141 | Publish relevant application events | All | P2 | Local application state | Exercise publish relevant application events in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-81FDA4A04 | UI | All | P2 | Local application state | Exercise uI in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3E24B630E | Recording engine | All | P2 | Local application state | Exercise recording engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-48C4362F7 | Learning engine | Basic | P2 | Local application state | Exercise learning engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3B9683866 | Analytics engine | All | P2 | Local application state | Exercise analytics engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C12E47D55 | Session persistence | All | P2 | Local application state | Exercise session persistence in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D9AE967CA | Personalization engine | All | P2 | Local application state | Exercise personalization engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DFD469706 | Command | All | P2 | Local application state | Exercise command in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4990DDE16 | Observer | All | P2 | Local application state | Exercise observer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A4681599D | Strategy | All | P2 | Local application state | Exercise strategy in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DAF372D3A | Adapter | All | P2 | Local application state | Exercise adapter in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-32E6D7488 | State | All | P2 | Local application state | Exercise state in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C4FF31A44 | Factory | All | P2 | Local application state | Exercise factory in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-88DB099FB | Facade | All | P2 | Local application state | Exercise facade in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F24BCD188 | Repository | All | P2 | Local application state | Exercise repository in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9652735D7 | Dependency Injection | All | P2 | Local application state | Exercise dependency Injection in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-759193F88 | Producer-Consumer | All | P2 | Local application state | Exercise producer-Consumer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 10. AI system architecture

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-F7C011CEE | Algorithmic intelligence and DSP | All | P2 | Authorized audio and track features | Exercise algorithmic intelligence and DSP in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-865F717B5 | Pretrained model inference | All | P2 | Authorized audio and track features | Exercise pretrained model inference in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-624B5C92C | Structured generative intelligence | All | P2 | Authorized audio and track features | Exercise structured generative intelligence in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6B66FDA23 | Future personalized machine learning | Basic | P2 | Authorized audio and track features | Exercise future personalized machine learning in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 10.1 Audio analysis pipeline

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-9D67A57BE | Validate format and accessibility | All | P2 | Audio graph and transport | Exercise validate format and accessibility in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D66BCA415 | Assign a unique track ID | All | P2 | Audio graph and transport | Exercise assign a unique track ID in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F15199919 | Calculate a content hash | All | P2 | Audio graph and transport | Exercise calculate a content hash in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-ABE301C77 | Extract metadata | All | P2 | Audio graph and transport | Exercise extract metadata in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-206A9A7A7 | Decode audio for analysis | All | P2 | Audio graph and transport | Exercise decode audio for analysis in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E1F46FA67 | Generate waveform data | All | P2 | Audio graph and transport | Exercise generate waveform data in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-328E9531D | Estimate BPM | All | P2 | Audio graph and transport | Exercise estimate BPM in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6A53332C9 | Detect beat positions | All | P2 | Audio graph and transport | Exercise detect beat positions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-14CB8540C | Estimate musical key | All | P2 | Audio graph and transport | Exercise estimate musical key in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6AC74E518 | Estimate loudness | All | P2 | Audio graph and transport | Exercise estimate loudness in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B9F6D9260 | Estimate energy | All | P2 | Audio graph and transport | Exercise estimate energy in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0D0B844A6 | Detect vocal activity where supported | All | P2 | Audio graph and transport | Exercise detect vocal activity where supported in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E68E170BB | Estimate song sections where supported | All | P2 | Audio graph and transport | Exercise estimate song sections where supported in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DC5B63F4B | Generate embeddings when supported | All | P2 | Audio graph and transport | Exercise generate embeddings when supported in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B3F775E69 | Persist analysis results | All | P2 | Audio graph and transport | Exercise persist analysis results in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-AE35439E6 | Update the recommendation index | All | P2 | Audio graph and transport | Exercise update the recommendation index in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8AB9B86AA | PENDING | All | P2 | Audio graph and transport | Exercise pENDING in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6DAD23C3F | RUNNING | All | P2 | Audio graph and transport | Exercise rUNNING in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F6AC86355 | COMPLETED | All | P2 | Audio graph and transport | Exercise cOMPLETED in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D3D5FA674 | FAILED | All | P2 | Audio graph and transport | Exercise fAILED in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6E80B0A92 | CANCELLED | All | P2 | Audio graph and transport | Exercise cANCELLED in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 10.3 Recommendation engine

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-8F9377F6E | Retrieve current track context | All | P2 | Authorized audio and track features | Exercise retrieve current track context in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D39EDC351 | Retrieve available library candidates | All | P2 | Authorized audio and track features | Exercise retrieve available library candidates in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EBADBD2C0 | Exclude missing or unauthorized audio | All | P2 | Authorized audio and track features | Exercise exclude missing or unauthorized audio in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C00BB5D01 | Apply user-selected constraints | All | P2 | Authorized audio and track features | Exercise apply user-selected constraints in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DE54BBAC3 | Generate candidate scores | All | P2 | Authorized audio and track features | Exercise generate candidate scores in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C0650FB4D | Rank candidates | All | P2 | Authorized audio and track features | Exercise rank candidates in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9A7E56259 | Return the top results | All | P2 | Authorized audio and track features | Exercise return the top results in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A9AF7BD4B | Explain each recommendation | All | P2 | Authorized audio and track features | Exercise explain each recommendation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E2D96C579 | Similar vibe | All | P2 | Authorized audio and track features | Exercise similar vibe in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6D5C141D7 | Higher energy | All | P2 | Authorized audio and track features | Exercise higher energy in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C4152693B | Lower energy | All | P2 | Authorized audio and track features | Exercise lower energy in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9A24C5769 | Compatible tempo | All | P2 | Authorized audio and track features | Exercise compatible tempo in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-983D28EEC | Harmonic compatibility | All | P2 | Authorized audio and track features | Exercise harmonic compatibility in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D912FC89F | Target genre | All | P2 | Authorized audio and track features | Exercise target genre in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-AF53CEEAE | Previously successful combinations | All | P2 | Authorized audio and track features | Exercise previously successful combinations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 10.4 Transition intelligence

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-52D7BBFA5 | Outgoing track | All | P2 | Authorized audio and track features | Exercise outgoing track in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B74CF0040 | Incoming track | All | P2 | Authorized audio and track features | Exercise incoming track in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-79D81D11A | Current playback position | All | P2 | Authorized audio and track features | Exercise current playback position in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8F98DA1A2 | Beatgrid | All | P2 | Authorized audio and track features | Exercise beatgrid in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-188F9AE60 | BPM | All | P2 | Authorized audio and track features | Exercise bPM in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F4FFE40E0 | Musical key | All | P2 | Authorized audio and track features | Exercise musical key in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-455151AEA | Phrase information | All | P2 | Authorized audio and track features | Exercise phrase information in its target workflow and verify the outcome after repeat use. | PARTIAL | Estimated boundaries are visible and seekable on the loaded deck. Structural labels and manual phrase editing remain open. |
| SK-2CB829646 | Vocal activity | All | P2 | Authorized audio and track features | Exercise vocal activity in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1A4C205D7 | Available effects | All | P2 | Authorized audio and track features | Exercise available effects in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-191A14131 | DJ experience level | All | P2 | Authorized audio and track features | Exercise dJ experience level in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-89DAE7AE3 | Desired energy direction | All | P2 | Authorized audio and track features | Exercise desired energy direction in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B6F57E3FA | Suggested mix-in position | All | P2 | Authorized audio and track features | Exercise suggested mix-in position in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5775560E4 | Suggested mix-out position | All | P2 | Authorized audio and track features | Exercise suggested mix-out position in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9A1D4B7CE | Transition duration | All | P2 | Authorized audio and track features | Exercise transition duration in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BE8100714 | Tempo adjustment | All | P1 | Authorized audio and track features | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-5C86D3CF3 | Recommended technique | All | P2 | Authorized audio and track features | Exercise recommended technique in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9B944346A | EQ automation | All | P2 | Authorized audio and track features | Exercise eQ automation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7C263BFA2 | Effects plan | All | P2 | Authorized audio and track features | Exercise effects plan in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2EAAAB08C | Potential risks | All | P2 | Authorized audio and track features | Exercise potential risks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BDACF28A7 | Confidence and feature availability | All | P2 | Authorized audio and track features | Exercise confidence and feature availability in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8419878A4 | Basic crossfade | Basic | P2 | Authorized audio and track features | Exercise basic crossfade in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B24A5824D | EQ blend | All | P2 | Authorized audio and track features | Exercise eQ blend in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D293CD8ED | Bass swap | All | P2 | Authorized audio and track features | Exercise bass swap in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-594123E2D | Filter transition | All | P2 | Authorized audio and track features | Exercise filter transition in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9C417CC5D | Echo out | All | P2 | Authorized audio and track features | Exercise echo out in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FC68EEDAB | Loop-based transition | All | P2 | Authorized audio and track features | Exercise loop-based transition in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A25AC6F46 | Intentional cut | All | P2 | Authorized audio and track features | Exercise intentional cut in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-14121E495 | Percussion bridge | All | P2 | Authorized audio and track features | Exercise percussion bridge in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5754C5413 | Half-time/double-time transitions | All | P2 | Authorized audio and track features | Exercise half-time/double-time transitions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-894B69A45 | Vocal-to-instrumental transition | All | P2 | Authorized audio and track features | Exercise vocal-to-instrumental transition in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 10.5 Genre bridge engine

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-C9F9B0AB9 | Avoid unnecessary repetitions | All | P2 | Local application state | Exercise avoid unnecessary repetitions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-00D203287 | Respect tempo-change limits | All | P2 | Local application state | Exercise respect tempo-change limits in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4957D298A | Respect user preferences | All | P2 | Local application state | Exercise respect user preferences in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CCC895E04 | Respect event restrictions | All | P2 | Local application state | Exercise respect event restrictions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-86D825B82 | Prefer locally available audio | All | P2 | Local application state | Exercise prefer locally available audio in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4F356519A | Limit bridge length | All | P2 | Local application state | Exercise limit bridge length in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 10.6 AI beat generation

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-8BC7EEFCE | Genre | All | P2 | Sampler and shared clock | Exercise genre in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A2CA89365 | BPM | All | P2 | Sampler and shared clock | Exercise bPM in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1FE9C2348 | Intensity | All | P2 | Sampler and shared clock | Exercise intensity in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BBA84EC6F | Number of bars | All | P2 | Sampler and shared clock | Exercise number of bars in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C162E0572 | Available samples | All | P2 | Sampler and shared clock | Exercise available samples in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-86D3A3DCD | Swing | All | P2 | Sampler and shared clock | Exercise swing in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Multi-bar shared-clock rhythm controls. Swing delays alternate sixteenths; click routes to master output. |
| SK-C62D8A953 | Existing rhythm density where known | All | P2 | Sampler and shared clock | Exercise existing rhythm density where known in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-555F93E8F | User preferences | All | P2 | Sampler and shared clock | Exercise user preferences in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 10.7 Pretrained model integration

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-A479E3884 | Stem separation | Intermediate | P2 | Authorized audio and track features | Exercise stem separation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-764DF5706 | Music genre classification | All | P2 | Authorized audio and track features | Exercise music genre classification in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8D8AC7740 | Mood classification | All | P2 | Authorized audio and track features | Exercise mood classification in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-30CC9B1B9 | Vocal detection | All | P2 | Authorized audio and track features | Exercise vocal detection in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FF8901C4F | Audio embeddings | All | P2 | Authorized audio and track features | Exercise audio embeddings in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-975CF03AF | Speech recognition | All | P2 | Authorized audio and track features | Exercise speech recognition in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F29BB971F | Accuracy | All | P2 | Authorized audio and track features | Exercise accuracy in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2B6B25909 | Inference speed | All | P2 | Authorized audio and track features | Exercise inference speed in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5B32A4031 | RAM usage | All | P2 | Authorized audio and track features | Exercise rAM usage in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EC29AFCDE | CPU/GPU compatibility | All | P2 | Authorized audio and track features | Exercise cPU/GPU compatibility in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-49C06BE25 | macOS compatibility | All | P2 | Authorized audio and track features | Exercise macOS compatibility in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A3BF4B005 | Commercial usage rights | All | P2 | Authorized audio and track features | Exercise commercial usage rights in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-03B55C4CE | Redistribution rights | All | P2 | Authorized audio and track features | Exercise redistribution rights in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-771DADBC9 | Model maintenance status | All | P2 | Authorized audio and track features | Exercise model maintenance status in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 10.8 Conversational copilot

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-36755A59E | Teach me how to mix these tracks | All | P2 | Local application state | Exercise teach me how to mix these tracks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9619F375D | Find a compatible next song | All | P2 | Local application state | Exercise find a compatible next song in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-115DFCBAE | Add a house beat | All | P2 | Local application state | Exercise add a house beat in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-12B24F07B | Increase energy | All | P2 | Local application state | Exercise increase energy in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CE806BFFD | Explain this control | All | P2 | Local application state | Exercise explain this control in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C1BDABF16 | Prepare a smooth transition | All | P2 | Local application state | Exercise prepare a smooth transition in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CE0C153D1 | Create a four-bar drum loop | All | P2 | Local application state | Exercise create a four-bar drum loop in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EDB02EEF7 | Show my mixing mistakes | All | P2 | Local application state | Exercise show my mixing mistakes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-28CCDBDA6 | Local model provider | All | P2 | Local application state | Exercise local model provider in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CC1397D8C | OpenAI-compatible provider | All | P2 | Local application state | Exercise openAI-compatible provider in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E64CA252F | Other supported external providers | All | P2 | Local application state | Exercise other supported external providers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 10.9 Personalization and future model training

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-A1689B6F9 | Accepted recommendations | All | P2 | Authorized audio and track features | Exercise accepted recommendations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2E7666EF8 | Rejected recommendations | All | P2 | Authorized audio and track features | Exercise rejected recommendations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-40895ECC8 | Modified transitions | All | P2 | Authorized audio and track features | Exercise modified transitions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F1B51CF28 | Saved beat patterns | All | P2 | Authorized audio and track features | Exercise saved beat patterns in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F9567924D | Explicit user ratings | All | P2 | Authorized audio and track features | Exercise explicit user ratings in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-701BB5480 | Preferred genres | All | P2 | Authorized audio and track features | Exercise preferred genres in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-709C70EA6 | Preferred BPM ranges | All | P2 | Authorized audio and track features | Exercise preferred BPM ranges in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-15AD381D4 | Preferred transition techniques | All | P2 | Authorized audio and track features | Exercise preferred transition techniques in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FC0C38716 | Practice progress | Basic | P2 | Authorized audio and track features | Exercise practice progress in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EE84777AE | Logistic regression | All | P2 | Authorized audio and track features | Exercise logistic regression in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E8428603A | Gradient boosted ranking | All | P2 | Authorized audio and track features | Exercise gradient boosted ranking in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-613D3DD9D | Learning-to-rank | Basic | P2 | Authorized audio and track features | Exercise learning-to-rank in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EA4BC1B31 | Audio-aware recommendation models | All | P2 | Authorized audio and track features | Exercise audio-aware recommendation models in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0C713AF41 | Context-aware beat generation | All | P2 | Authorized audio and track features | Exercise context-aware beat generation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7DE323F55 | smallkan Transition AI | All | P2 | Authorized audio and track features | Exercise smallkan Transition AI in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B18852F19 | smallkan Creative AI | All | P2 | Authorized audio and track features | Exercise smallkan Creative AI in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B920B7624 | smallkan Personal AI | All | P2 | Authorized audio and track features | Exercise smallkan Personal AI in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 11. Database and persistence architecture

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-68104B513 | Track | All | P2 | Storage schema and permissions | Exercise track in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1E267F3F5 | TrackSource | All | P2 | Storage schema and permissions | Exercise trackSource in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D9B976452 | TrackAnalysis | All | P2 | Storage schema and permissions | Exercise trackAnalysis in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8312CAAA1 | AudioEmbedding | All | P2 | Storage schema and permissions | Exercise audioEmbedding in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B69A5A83B | TrackCue | All | P2 | Storage schema and permissions | Exercise trackCue in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9DE69084A | BeatGrid | All | P2 | Storage schema and permissions | Exercise beatGrid in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C6CB9036D | Playlist | All | P2 | Storage schema and permissions | Exercise playlist in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Revisioned bounded preparation document in SQLite or IndexedDB. Normalized relational entities remain future work. |
| SK-4CE3F696E | PlaylistTrack | All | P2 | Storage schema and permissions | Exercise playlistTrack in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Persist ordered track references with deduplication. Media remains intact. |
| SK-0B71A830F | Sample | All | P2 | Storage schema and permissions | Exercise sample in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8D878389E | SamplePack | All | P2 | Storage schema and permissions | Exercise samplePack in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9B4D7B5CD | BeatPattern | All | P2 | Storage schema and permissions | Exercise beatPattern in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-04DFC7FC7 | RemixProject | Intermediate | P2 | Storage schema and permissions | Exercise remixProject in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3A848A5C4 | StemAsset | Intermediate | P2 | Storage schema and permissions | Exercise stemAsset in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7132654C1 | EffectPreset | All | P2 | Storage schema and permissions | Exercise effectPreset in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BE2688124 | PerformanceScene | All | P2 | Storage schema and permissions | Exercise performanceScene in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-44FEECB6C | Session | All | P2 | Storage schema and permissions | Exercise session in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3A96BBAAB | SessionTrack | All | P2 | Storage schema and permissions | Exercise sessionTrack in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A43092C00 | Transition | All | P2 | Storage schema and permissions | Exercise transition in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-91A6E506B | PerformanceEvent | All | P2 | Storage schema and permissions | Exercise performanceEvent in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D1CF90A8B | Recording | All | P2 | Storage schema and permissions | Exercise recording in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3A16F197B | Lesson | Basic | P2 | Storage schema and permissions | Exercise lesson in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5D4023479 | LessonProgress | Basic | P2 | Storage schema and permissions | Exercise lessonProgress in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A0CEC4301 | UserPreference | All | P2 | Storage schema and permissions | Exercise userPreference in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BC4C053CB | ControllerMapping | All | P2 | Storage schema and permissions | Exercise controllerMapping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D38FC5104 | RecommendationFeedback | All | P2 | Storage schema and permissions | Exercise recommendationFeedback in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B1CFB98AD | AnalysisJob | All | P1 | Storage schema and permissions | Exercise analysisJob in its target workflow and verify the outcome after repeat use. | PARTIAL | Local metadata, protected original media and implemented adapters. Job cancellation/retry, external cover extraction and expanded indexes remain open. |
| SK-D5B545286 | ModelRegistry | All | P2 | Storage schema and permissions | Exercise modelRegistry in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A63BCABAB | ApplicationSettings | All | P2 | Storage schema and permissions | Exercise applicationSettings in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-40579975A | SyncOutbox | All | P2 | Storage schema and permissions | Exercise syncOutbox in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-06458DD1A | Foreign keys | All | P2 | Storage schema and permissions | Exercise foreign keys in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-575A13EF3 | Transactions | All | P2 | Storage schema and permissions | Exercise transactions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A6683E747 | Schema migrations | All | P2 | Storage schema and permissions | Exercise schema migrations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-00095468F | Unique constraints | All | P2 | Storage schema and permissions | Exercise unique constraints in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CC62B282B | Content hash indexes | All | P2 | Storage schema and permissions | Exercise content hash indexes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9E0B8AE99 | BPM indexes | All | P2 | Storage schema and permissions | Exercise bPM indexes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F20A577D8 | Search indexes | All | P2 | Storage schema and permissions | Exercise search indexes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C8A7D49B5 | Analysis status indexes | All | P1 | Storage schema and permissions | Exercise analysis status indexes in its target workflow and verify the outcome after repeat use. | PARTIAL | Local metadata, protected original media and implemented adapters. Job cancellation/retry, external cover extraction and expanded indexes remain open. |
| SK-6C5CFFB2E | Playlist ordering | All | P2 | Storage schema and permissions | Exercise playlist ordering in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Move references up/down, preserve order across restart; BPM sorting disabled in ordered views. |
| SK-48DF992E0 | Version fields | All | P2 | Storage schema and permissions | Exercise version fields in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BDBFC0CF5 | PostgreSQL | All | P2 | Storage schema and permissions | Exercise postgreSQL in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6A91652D8 | Device-specific sync state | All | P2 | Storage schema and permissions | Exercise device-specific sync state in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C7FE5B0B5 | Transactional outbox | All | P2 | Storage schema and permissions | Exercise transactional outbox in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FBCDF6309 | Idempotent synchronization | All | P2 | Storage schema and permissions | Exercise idempotent synchronization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-93AF52DBC | Record versions | All | P2 | Storage schema and permissions | Exercise record versions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3DCDF1801 | Conflict resolution | All | P2 | Storage schema and permissions | Exercise conflict resolution in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9D1766E4A | Tombstones for deleted records | All | P2 | Storage schema and permissions | Exercise tombstones for deleted records in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-55A0BE271 | Retry with exponential backoff | All | P2 | Storage schema and permissions | Exercise retry with exponential backoff in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Local scalability

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-7EA810E1B | Large music libraries | All | P2 | Storage schema and permissions | Exercise large music libraries in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FC41EBEE0 | Multiple decks | All | P2 | Storage schema and permissions | Exercise multiple decks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CFC25DEBA | Many simultaneous samples | All | P2 | Storage schema and permissions | Exercise many simultaneous samples in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FA909666F | Advanced effects | All | P2 | Storage schema and permissions | Exercise advanced effects in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8686D5399 | Long performance sessions | All | P2 | Storage schema and permissions | Exercise long performance sessions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-89804439E | Cached stem playback | Intermediate | P2 | Storage schema and permissions | Exercise cached stem playback in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-286956735 | Background audio analysis | All | P2 | Storage schema and permissions | Exercise background audio analysis in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-04773BD5D | Virtualized library tables | All | P2 | Storage schema and permissions | Exercise virtualized library tables in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-29697FB1E | Lazy loading | All | P2 | Storage schema and permissions | Exercise lazy loading in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-83D1D6B3A | Bounded background concurrency | All | P2 | Storage schema and permissions | Exercise bounded background concurrency in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EF4349E03 | LRU caches where appropriate | All | P2 | Storage schema and permissions | Exercise lRU caches where appropriate in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-788E52D30 | Incremental library indexing | All | P2 | Storage schema and permissions | Exercise incremental library indexing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A5FBB96A0 | Multiresolution waveform caches | All | P2 | Storage schema and permissions | Exercise multiresolution waveform caches in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5783F3E18 | Streaming or chunked decoding for large audio files when available | All | P2 | Storage schema and permissions | Exercise streaming or chunked decoding for large audio files when available in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-88553C220 | Background analysis throttling | All | P2 | Storage schema and permissions | Exercise background analysis throttling in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2E51BEA8C | Resource limits | All | P2 | Storage schema and permissions | Exercise resource limits in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9A5B78EEF | Explicit cancellation | All | P2 | Storage schema and permissions | Exercise explicit cancellation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-44515D906 | Efficient rendering | All | P2 | Storage schema and permissions | Exercise efficient rendering in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Cloud scalability

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-F501C3C59 | Add replicas behind a load balancer | All | P2 | Storage schema and permissions | Exercise add replicas behind a load balancer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5F9FA9B02 | Introduce Redis caching where measured | All | P2 | Storage schema and permissions | Exercise introduce Redis caching where measured in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-07F7BF40E | Use SQS for asynchronous jobs | All | P2 | Storage schema and permissions | Exercise use SQS for asynchronous jobs in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BE53E7CF1 | Scale CPU and GPU workers independently | All | P2 | Storage schema and permissions | Exercise scale CPU and GPU workers independently in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2B6D19742 | Use PostgreSQL indexes and connection pooling | All | P2 | Storage schema and permissions | Exercise use PostgreSQL indexes and connection pooling in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8C9F8A943 | Introduce read replicas when justified | All | P2 | Storage schema and permissions | Exercise introduce read replicas when justified in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-25D4F61BB | Use S3 for authorized large assets | All | P2 | Storage schema and permissions | Exercise use S3 for authorized large assets in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-86CDDCFC2 | Batch permitted telemetry | All | P2 | Storage schema and permissions | Exercise batch permitted telemetry in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B6B450077 | Apply rate limits | All | P2 | Storage schema and permissions | Exercise apply rate limits in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1D9E67FD4 | Use idempotency keys | All | P2 | Storage schema and permissions | Exercise use idempotency keys in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BE2E50150 | Add observability | All | P2 | Storage schema and permissions | Exercise add observability in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Proposed engineering targets

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-25BB75498 | Local music library: 100,000 indexed tracks | All | P2 | Local application state | Exercise local music library: 100,000 indexed tracks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E41106260 | Cached recommendation latency: under 300 ms on representative hardware | All | P2 | Local application state | Exercise cached recommendation latency: under 300 ms on representative hardware in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-ED0D9D568 | UI target: approximately 60 FPS where practical | All | P2 | Local application state | Exercise uI target: approximately 60 FPS where practical in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CFEAFA1D8 | Native audio latency: under 10 ms on suitable configurations | Advanced | P2 | Local application state | Exercise native audio latency: under 10 ms on suitable configurations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E87DDE880 | Reliable multi-hour playback | All | P2 | Local application state | Exercise reliable multi-hour playback in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7E88C706F | Offline core operation | All | P2 | Local application state | Exercise offline core operation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-79510B079 | Cloud availability target: 99.9% once cloud services launch | All | P2 | Local application state | Exercise cloud availability target: 99.9% once cloud services launch in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 13. Concurrency and resource management

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-4A0B1501B | Real-time audio processing | All | P2 | Local application state | Exercise real-time audio processing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-724C485F6 | UI rendering | All | P2 | Local application state | Exercise uI rendering in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4BFA63FFC | Audio decoding | All | P2 | Local application state | Exercise audio decoding in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C3B1A2C53 | Music analysis | All | P2 | Local application state | Exercise music analysis in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5717C01AB | Model inference | All | P2 | Local application state | Exercise model inference in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-279915F5B | Database persistence | All | P2 | Local application state | Exercise database persistence in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B8212C254 | File recording | All | P2 | Local application state | Exercise file recording in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-52BEDBB64 | Cloud synchronization | All | P2 | Local application state | Exercise cloud synchronization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B4A621E26 | Mobile controller communication | All | P2 | Local application state | Exercise mobile controller communication in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B50352F9F | Reduce unnecessary UI updates | All | P2 | Local application state | Exercise reduce unnecessary UI updates in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B0D99EC25 | Pause or throttle heavy analysis jobs | All | P2 | Local application state | Exercise pause or throttle heavy analysis jobs in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DDD3CC34F | Defer optional AI inference | All | P2 | Local application state | Exercise defer optional AI inference in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4F698FE05 | Preserve music playback | All | P2 | Local application state | Exercise preserve music playback in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F6DB8990D | Notify the user appropriately | All | P2 | Local application state | Exercise notify the user appropriately in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 14. Security architecture

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-94FB908A9 | Context isolation enabled | All | P2 | Local application state | Exercise context isolation enabled in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E88E1AF53 | Renderer sandboxing where compatible | All | P2 | Local application state | Exercise renderer sandboxing where compatible in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E26C29197 | Node integration disabled in the renderer | All | P2 | Local application state | Exercise node integration disabled in the renderer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B96CE69CB | Narrow preload bridge | All | P2 | Local application state | Exercise narrow preload bridge in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BA63CE851 | Strict IPC allowlist | All | P2 | Local application state | Exercise strict IPC allowlist in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EA7284BD2 | Input validation | All | P2 | Local application state | Exercise input validation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4C9D0D616 | Content Security Policy | All | P1 | Local application state | Exercise the fixed preload library API in Electron and check database-backed import and lookup. | IMPLEMENTED | Desktop build. |
| SK-E26AF4E22 | Restricted filesystem access | Intermediate | P1 | Local application state | Exercise the fixed preload library API in Electron and check database-backed import and lookup. | IMPLEMENTED | Desktop build. |
| SK-9AC7AF5F4 | Safe handling of imported metadata | All | P2 | Local application state | Exercise safe handling of imported metadata in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2B40D4B72 | No arbitrary command execution | All | P1 | Local application state | Exercise no arbitrary command execution in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-042B7F945 | OAuth/OIDC | All | P2 | Local application state | Exercise oAuth/OIDC in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A0B342960 | Secure token storage | All | P2 | Local application state | Exercise secure token storage in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-ED7F93E30 | HTTPS | All | P2 | Local application state | Exercise hTTPS in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D1F7FFC8B | Authorization checks | All | P2 | Local application state | Exercise authorization checks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EEF74E565 | Rate limiting | All | P2 | Local application state | Exercise rate limiting in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6DC91521A | Tenant isolation | All | P2 | Local application state | Exercise tenant isolation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-116F9972B | Secret management | All | P2 | Local application state | Exercise secret management in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-71F9C40FF | Auditable sensitive actions | All | P2 | Local application state | Exercise auditable sensitive actions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E64AE4692 | Short-lived pairing credentials | All | P2 | Local application state | Exercise short-lived pairing credentials in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-897D23E7D | Explicit user approval | All | P2 | Local application state | Exercise explicit user approval in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-24314E4D9 | Authenticated WebSocket sessions | All | P2 | Local application state | Exercise authenticated WebSocket sessions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FADE1C7DB | Device revocation | All | P2 | Local application state | Exercise device revocation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B53804500 | Replay protection where appropriate | All | P2 | Local application state | Exercise replay protection where appropriate in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A613704D6 | No unrestricted access to the local filesystem | Intermediate | P2 | Local application state | Exercise no unrestricted access to the local filesystem in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-913D137F3 | Typed and validated tool calls | All | P2 | Local application state | Exercise typed and validated tool calls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-901F4C035 | Explicit permissions | All | P2 | Local application state | Exercise explicit permissions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6862282CC | Manual override | All | P2 | Local application state | Exercise manual override in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8FCA5DD83 | Preview before sensitive audio changes | All | P1 | Local application state | Exercise preview before sensitive audio changes in its target workflow and verify the outcome after repeat use. | PARTIAL | Initial two-deck local workflow. |
| SK-C228E7A14 | No arbitrary system commands | Intermediate | P2 | Local application state | Exercise no arbitrary system commands in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5EA2538B0 | No unapproved file uploads | All | P1 | Local application state | Exercise no unapproved file uploads in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |

## Branding

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-15676AD15 | Background: #0C0D10 | All | P2 | Local application state | Exercise background: #0C0D10 in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F53CE856D | Main surface: #15171C | All | P2 | Local application state | Exercise main surface: #15171C in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D0B6785F6 | Elevated surface: #1D2027 | All | P2 | Local application state | Exercise elevated surface: #1D2027 in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A76BA6366 | Primary accent: #C5FF54 | All | P2 | Local application state | Exercise primary accent: #C5FF54 in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-965DA9EC2 | Secondary accent: #9F8CFF | All | P2 | Local application state | Exercise secondary accent: #9F8CFF in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1DFD05857 | Deck A: #5E91FF | All | P2 | Local application state | Exercise deck A: #5E91FF in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-66375F3ED | Deck B: #42D9B0 | All | P2 | Local application state | Exercise deck B: #42D9B0 in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EFFDF2AA0 | Primary text: #F2F3F5 | All | P2 | Local application state | Exercise primary text: #F2F3F5 in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-DCF601D8B | Secondary text: #9298A6 | All | P2 | Local application state | Exercise secondary text: #9298A6 in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E8AC7840E | Warning: #FFB454 | All | P2 | Local application state | Exercise warning: #FFB454 in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3149C88DD | Error: #FF626F | All | P2 | Local application state | Exercise error: #FF626F in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Main layout

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-028E8D61B | smallkan branding | All | P2 | Authorized audio and track features | Exercise smallkan branding in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6B5FCC2D6 | Experience mode selector | All | P1 | Authorized audio and track features | Exercise experience mode selector in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-AB216A9B8 | Workspace selector | All | P2 | Authorized audio and track features | Exercise workspace selector in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3EABFED6D | Master BPM | All | P1 | Authorized audio and track features | Exercise master BPM in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-6D31A7613 | Audio engine status | All | P2 | Authorized audio and track features | Exercise audio engine status in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EFA8D7D12 | Output device selection | All | P2 | Authorized audio and track features | Exercise output device selection in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-276CC65D7 | Recording indicator | All | P2 | Authorized audio and track features | Exercise recording indicator in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8479EA026 | AI assistance mode | All | P1 | Authorized audio and track features | Exercise aI assistance mode in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-C7BEF9B21 | Settings | All | P2 | Authorized audio and track features | Exercise settings in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FB0883C00 | Mix Studio | All | P2 | Authorized audio and track features | Exercise mix Studio in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3CF0969A1 | Music Library | All | P1 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-B6035120F | Beat Lab | All | P2 | Authorized audio and track features | Exercise beat Lab in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8C0A3BF6F | Remix Lab | Intermediate | P2 | Authorized audio and track features | Exercise remix Lab in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9BFDFE0B4 | FX Studio | All | P2 | Authorized audio and track features | Exercise fX Studio in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-462D0D1A6 | DJ Academy | All | P2 | Authorized audio and track features | Exercise dJ Academy in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3AFF852D7 | Performance Studio | All | P2 | Authorized audio and track features | Exercise performance Studio in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8CCFBDE46 | Controller Hub | All | P2 | Authorized audio and track features | Exercise controller Hub in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-95A805BE5 | Recording Studio | All | P2 | Authorized audio and track features | Exercise recording Studio in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9E15C5AAB | Visual Studio | All | P2 | Authorized audio and track features | Exercise visual Studio in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-921275377 | Analytics Studio | All | P2 | Authorized audio and track features | Exercise analytics Studio in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FE4795417 | Performance Guardian | All | P2 | Authorized audio and track features | Exercise performance Guardian in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D0ABED40F | Two DJ decks | All | P2 | Authorized audio and track features | Exercise two DJ decks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-54474B603 | Actual scrolling waveforms | All | P1 | Authorized audio and track features | Exercise actual scrolling waveforms in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-2496AF45F | Beat markers | All | P1 | Authorized audio and track features | Exercise beat markers in its target workflow and verify the outcome after repeat use. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-0BE53112D | BPM and key | All | P2 | Authorized audio and track features | Exercise bPM and key in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-75DEE665E | Playback controls | All | P1 | Authorized audio and track features | Exercise playback controls in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-70FF96115 | Hot cues | All | P1 | Authorized audio and track features | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-FE0E139A7 | Loop controls | All | P2 | Authorized audio and track features | Exercise loop controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4B5C2ED18 | Mixer | All | P2 | Authorized audio and track features | Exercise mixer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F259251C1 | EQ controls | All | P2 | Authorized audio and track features | Exercise eQ controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-813BF5B4E | Crossfader | All | P1 | Authorized audio and track features | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-6DA7435DF | Performance pads | All | P2 | Authorized audio and track features | Exercise performance pads in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8BDD96554 | Audio level meters | All | P1 | Authorized audio and track features | Exercise audio level meters in its target workflow and verify the outcome after repeat use. | PARTIAL | Local master controls, measured master level and compressor limiting. Session restores deck IDs and selected settings. Full routing and performance snapshots remain open. |
| SK-B87FFB9B2 | AI Copilot | All | P1 | Authorized audio and track features | Exercise aI Copilot in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-76EFBF113 | Next-track recommendations | All | P1 | Authorized audio and track features | Load known tracks, inspect the reasons and preview the plan before initiating a blend. | IMPLEMENTED | Deterministic tempo/key rules and four-bar A-to-B blend. |
| SK-DBA703563 | Transition recommendations | All | P2 | Authorized audio and track features | Exercise transition recommendations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EB397A723 | Contextual guidance | All | P2 | Authorized audio and track features | Exercise contextual guidance in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8A7BE48A1 | Beginner explanations | All | P2 | Authorized audio and track features | Exercise beginner explanations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D0AB4C555 | Performance warnings | All | P2 | Authorized audio and track features | Exercise performance warnings in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F2F6A9536 | Search | All | P1 | Authorized audio and track features | Exercise search in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-4A8A0CC03 | Playlists | All | P2 | Authorized audio and track features | Exercise playlists in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Create, rename, delete and order local reference playlists; 100 playlists and 2,000 tracks each. Smart rules and versioned JSON exchange are also available. |
| SK-235D67729 | Track metadata | All | P2 | Authorized audio and track features | Exercise track metadata in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7E4AF99A8 | Upcoming tracks | All | P2 | Authorized audio and track features | Exercise upcoming tracks in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Persisted manual queue with next-track loading and ordering. |
| SK-50005AFEC | Expandable sequencer | All | P2 | Authorized audio and track features | Exercise expandable sequencer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Intermediate interface

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-A506FC18D | Detailed EQ | Intermediate | P2 | Local application state | Exercise detailed EQ in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-769812BB8 | Hot cues | Intermediate | P1 | Local application state | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-8C46F9DC6 | Looping | Intermediate | P2 | Local application state | Exercise looping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-743F487B8 | Effects | Intermediate | P2 | Local application state | Exercise effects in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6AD652893 | Pads | Intermediate | P2 | Local application state | Exercise pads in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-AE8B014DA | Beat sequencer | Intermediate | P2 | Local application state | Exercise beat sequencer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-7A8435359 | Remix controls | Intermediate | P2 | Local application state | Exercise remix controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Advanced interface

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-D137DFF39 | Advanced routing | Advanced | P2 | Local application state | Exercise advanced routing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-756F52E25 | Multiple decks | Advanced | P2 | Local application state | Exercise multiple decks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E58DA2ED2 | Detailed parameter controls | Advanced | P2 | Local application state | Exercise detailed parameter controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A5F5BF21F | Automation | Advanced | P2 | Local application state | Exercise automation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E5E7D35B6 | Performance scenes | Advanced | P2 | Local application state | Exercise performance scenes in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C0120AB63 | Controller configuration | Advanced | P2 | Local application state | Exercise controller configuration in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FDFB6138A | Multitrack tools | Advanced | P2 | Local application state | Exercise multitrack tools in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## 16. Keyboard-first performance design

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-DFFDC1BAB | Configurable keyboard mappings | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-4EC436F82 | Separate mixing and finger-drumming layouts | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-753AA1C07 | Shortcut discovery | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-5D09A8FA6 | Key conflict detection | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-0C35020E9 | Shortcut editing | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |
| SK-176F05037 | Performance lock | All | P2 | Local application state | Exercise performance lock in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C51B197CB | Input focus handling | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-4C0A8A70D | Protection against repeated accidental commands | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |

## Phase 0 — Foundation

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-D742216AF | Inspect the repository and existing code | All | P0 | Local application state | Exercise inspect the repository and existing code in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CD3F4EE70 | Identify existing functionality | All | P0 | Local application state | Exercise identify existing functionality in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4399BA706 | Preserve useful implementations | All | P0 | Local application state | Exercise preserve useful implementations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D556B61B2 | Establish the project architecture | All | P0 | Local application state | Exercise establish the project architecture in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-38B24FDC7 | Initialize Electron, React, TypeScript and Vite if necessary | All | P0 | Local application state | Exercise initialize Electron, React, TypeScript and Vite if necessary in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-73CD07F96 | Set up testing, linting and formatting | All | P0 | Local application state | Exercise set up testing, linting and formatting in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1C7D09033 | Create documentation | All | P0 | Local application state | Exercise create documentation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-5DDEFCB2B | Create a complete feature matrix | All | P0 | Local application state | Exercise create a complete feature matrix in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-ACF522AFA | Record important architectural decisions | All | P0 | Local application state | Exercise record important architectural decisions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Phase 1 — Functional audio workstation

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-11B01FC81 | Real local audio import | All | P0 | Audio graph and transport | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-796BB2C8C | Music library | All | P0 | Audio graph and transport | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-587DBD2EB | Two independent decks | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-FB32018EC | Independent play and pause | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-A9D409ABC | Seek | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-C1EBCDE00 | Actual waveforms | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-F2B4947AD | Accurate playback progress | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-945ACD7C7 | Deck volume controls | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-30DB5FFEF | Master volume | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-FFF53D510 | Crossfader | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-442850A00 | Three-band EQ | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-3B9384ED7 | High-pass and low-pass filters | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-3E89FFB10 | Basic tempo adjustment | Basic | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-7065695D6 | Audio meters | All | P0 | Audio graph and transport | Exercise audio meters in its target workflow and verify the outcome after repeat use. | PARTIAL | Initial two-deck local workflow. |
| SK-ADEDDA4E6 | Gain staging | All | P0 | Audio graph and transport | Exercise gain staging in its target workflow and verify the outcome after repeat use. | PARTIAL | Local master controls, measured master level and compressor limiting. Session restores deck IDs and selected settings. Full routing and performance snapshots remain open. |
| SK-1A2FCF8FC | Basic limiting | Basic | P0 | Audio graph and transport | Exercise basic limiting in its target workflow and verify the outcome after repeat use. | PARTIAL | Local master controls, measured master level and compressor limiting. Session restores deck IDs and selected settings. Full routing and performance snapshots remain open. |
| SK-2403D4E25 | Hot cues | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-9CD74EDCF | Loop playback | All | P0 | Audio graph and transport | Load two originals. Exercise the named control and check the signal or source position. | IMPLEMENTED | Two decoded decks, four cue slots and fixed loop lengths. Speed changes pitch. |
| SK-A0275F731 | Keyboard controls | All | P0 | Audio graph and transport | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Pad layout is fixed. Deck bindings accept letters, digits and arrow keys. |

## Phase 2 — Music analysis

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-850AEE6DB | Metadata extraction | All | P0 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-4E1B086F2 | Duration detection | All | P0 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-2FF163F5A | Waveform generation | All | P0 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-F8955B378 | BPM estimation | All | P0 | Authorized audio and track features | Exercise bPM estimation in its target workflow and verify the outcome after repeat use. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-743E768EF | Beat positions | All | P0 | Authorized audio and track features | Exercise beat positions in its target workflow and verify the outcome after repeat use. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-522C13B0F | Musical key estimation | All | P0 | Authorized audio and track features | Exercise musical key estimation in its target workflow and verify the outcome after repeat use. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-EC078FDC8 | Analysis job state | All | P0 | Authorized audio and track features | Exercise analysis job state in its target workflow and verify the outcome after repeat use. | PARTIAL | Persisted pending/running/completed/failed state, attempts, errors and user retry. Cancellation and bounded automatic worker retries are implemented. |
| SK-2B52FDFD1 | Cached results | All | P0 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-2712A9184 | Manual BPM and key correction | All | P0 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |
| SK-65ED4DC5D | Background processing | All | P0 | Authorized audio and track features | Import a tagged file, load it, reopen the application and compare the saved identity and metadata. | IMPLEMENTED | Music remains on the device. Supported codecs depend on Chromium. |

## Phase 3 — Beat Lab

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-5C38DCFD0 | 16 functioning drum pads | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-7CE348374 | Original synthesized drum samples | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-4AD183760 | Keyboard triggering | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-BD185F814 | Working 16-step sequencer | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-0F8B4D98E | Multiple instrument tracks | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-DF1E49456 | BPM adjustment | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-2ACAAF2C6 | Shared master clock | All | P0 | Sampler and shared clock | Exercise shared master clock in its target workflow and verify the outcome after repeat use. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-07A99222D | Pattern editing | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-D59847F9B | Instrument volume | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-255398D0B | Mute and solo | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-9F27CEA46 | Genre-based presets | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-3F5A1072F | Pattern saving and loading | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-739B00ACF | Rule-based beat generation | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-F8AD58C3A | Playback over either deck | All | P0 | Sampler and shared clock | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |

## Phase 4 — Initial AI intelligence

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-ADB2975B7 | Track compatibility ranking | All | P0 | Authorized audio and track features | Load known tracks, inspect the reasons and preview the plan before initiating a blend. | IMPLEMENTED | Deterministic tempo/key rules and four-bar A-to-B blend. |
| SK-63DF08288 | BPM-based recommendations | All | P0 | Authorized audio and track features | Load known tracks, inspect the reasons and preview the plan before initiating a blend. | IMPLEMENTED | Deterministic tempo/key rules and four-bar A-to-B blend. |
| SK-D8AFDF0BF | Key compatibility when available | All | P0 | Authorized audio and track features | Load known tracks, inspect the reasons and preview the plan before initiating a blend. | IMPLEMENTED | Deterministic tempo/key rules and four-bar A-to-B blend. |
| SK-B15FD2739 | Explainable recommendations | All | P0 | Authorized audio and track features | Load known tracks, inspect the reasons and preview the plan before initiating a blend. | IMPLEMENTED | Deterministic tempo/key rules and four-bar A-to-B blend. |
| SK-BA512147E | Basic transition planning | Basic | P0 | Authorized audio and track features | Load known tracks, inspect the reasons and preview the plan before initiating a blend. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-D0C319AC8 | Genre-based beat generation | All | P0 | Authorized audio and track features | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-EB0A5C934 | Contextual local copilot | All | P0 | Authorized audio and track features | Exercise contextual local copilot in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-73B78BA53 | Structured AI actions | All | P0 | Authorized audio and track features | Exercise structured AI actions in its target workflow and verify the outcome after repeat use. | PARTIAL | Working first-mix subset. See the dedicated mixer, lessons, pattern and transition rows. |
| SK-D6B541EF6 | User approval for assisted transitions | All | P0 | Authorized audio and track features | Load known tracks, inspect the reasons and preview the plan before initiating a blend. | IMPLEMENTED | Deterministic tempo/key rules and four-bar A-to-B blend. |
| SK-E3B8D74F7 | Basic recommendation feedback | Basic | P0 | Authorized audio and track features | Load known tracks, inspect the reasons and preview the plan before initiating a blend. | IMPLEMENTED | Deterministic tempo/key rules and four-bar A-to-B blend. |

## Phase 5 — DJ Academy

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-FACB7D98C | Understanding beats | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | IMPLEMENTED | First guided mix curriculum. |
| SK-D3238D901 | Understanding BPM | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | IMPLEMENTED | First guided mix curriculum. |
| SK-3DCC05DC7 | Understanding the two decks | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | IMPLEMENTED | First guided mix curriculum. |
| SK-26DA2084B | Playing your first song | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | IMPLEMENTED | First guided mix curriculum. |
| SK-FE519BA91 | Loading the second song | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | IMPLEMENTED | First guided mix curriculum. |
| SK-77D033C43 | Beat synchronization | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | PARTIAL | Constant tempo. Estimated phase on desktop and score grids on practice tracks. Manual confirmation advised. |
| SK-74DE710B0 | Using the crossfader | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | IMPLEMENTED | First guided mix curriculum. |
| SK-BA0BC049F | Understanding EQ | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | IMPLEMENTED | First guided mix curriculum. |
| SK-AE0C215AF | Creating your first drum pattern | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | IMPLEMENTED | First guided mix curriculum. |
| SK-18D39410D | Adding beats over a song | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | IMPLEMENTED | First guided mix curriculum. |
| SK-FCC61CF34 | Completing your first guided mix | All | P0 | Command events and lesson progress | Perform the matching command in the active lesson and confirm persisted progression. | IMPLEMENTED | First guided mix curriculum. |

## Phase 6 — Effects and reliability

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-E8D594506 | Echo/delay | All | P0 | Local application state | Apply the effect or start recording and inspect a decoded master capture. | IMPLEMENTED | Master mix export uses the runtime MediaRecorder codec. |
| SK-2F2FED68A | Reverb | All | P0 | Local application state | Apply the effect or start recording and inspect a decoded master capture. | IMPLEMENTED | Master mix export uses the runtime MediaRecorder codec. |
| SK-E017077AA | Simple build-up macro | All | P0 | Local application state | Exercise simple build-up macro in its target workflow and verify the outcome after repeat use. | PARTIAL | Beat Lab queues a one-bar snare roll into a downbeat impact. Deck FX macros remain open. |
| SK-95ACB3323 | Smooth-transition macro | All | P0 | Local application state | Exercise smooth-transition macro in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2465862D2 | Session saving | All | P0 | Local application state | Exercise session saving in its target workflow and verify the outcome after repeat use. | PARTIAL | Local master controls, measured master level and compressor limiting. Session restores deck IDs and selected settings. Full routing and performance snapshots remain open. |
| SK-E0F80FB32 | User settings | All | P0 | Local application state | Perform the relevant exercise with a local track and reopen the app to confirm saved progress. | IMPLEMENTED | Progress and settings are per local profile. |
| SK-54616CE54 | Pattern persistence | All | P0 | Local application state | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-42280263F | Master recording | All | P0 | Local application state | Apply the effect or start recording and inspect a decoded master capture. | IMPLEMENTED | Master mix export uses the runtime MediaRecorder codec. |
| SK-2586AD603 | Offline operation | All | P0 | Local application state | Perform the relevant exercise with a local track and reopen the app to confirm saved progress. | IMPLEMENTED | Progress and settings are per local profile. |
| SK-09AC4636A | Graceful error handling | All | P0 | Local application state | Exercise graceful error handling in its target workflow and verify the outcome after repeat use. | PARTIAL | Local metadata, protected original media and implemented adapters. Job cancellation/retry, external cover extraction and expanded indexes remain open. |

## Milestone A — Advanced music intelligence

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-CC3CE937D | Improved beatgrids | Advanced | P2 | Authorized audio and track features | Exercise improved beatgrids in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D453FFBAA | Downbeat detection | Advanced | P2 | Authorized audio and track features | Exercise downbeat detection in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F4E560E00 | Phrase detection | Advanced | P2 | Authorized audio and track features | Exercise phrase detection in its target workflow and verify the outcome after repeat use. | PARTIAL | Local detection estimates sustained level or texture changes on known 4/4 grids. Long tracks use the first and last 48 bars. Structural labeling and broader music validation remain open. |
| SK-1C98B0113 | Reliable key detection | Advanced | P2 | Authorized audio and track features | Exercise reliable key detection in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8444A6F2E | Vocal activity detection | Advanced | P2 | Authorized audio and track features | Exercise vocal activity detection in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-060FCA89F | Genre classification | Advanced | P2 | Authorized audio and track features | Exercise genre classification in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D830FEEC5 | Audio embeddings | Advanced | P2 | Authorized audio and track features | Exercise audio embeddings in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A781897EA | Improved recommendations | Advanced | P2 | Authorized audio and track features | Exercise improved recommendations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0FA1F521D | Transition previews | Advanced | P2 | Authorized audio and track features | Exercise transition previews in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D93E91BA3 | Genre bridge engine | Advanced | P2 | Authorized audio and track features | Exercise genre bridge engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Milestone B — AI Creative Production

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-F986E895D | Pretrained stem separation | Intermediate | P2 | Authorized audio and track features | Exercise pretrained stem separation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-54DE687CF | Vocal chopping | Intermediate | P2 | Authorized audio and track features | Exercise vocal chopping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F7FB82486 | Mashups | Intermediate | P2 | Authorized audio and track features | Exercise mashups in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1A84529E5 | Live remixing | Intermediate | P2 | Authorized audio and track features | Exercise live remixing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-46BDD4771 | Advanced rhythm generation | All | P2 | Authorized audio and track features | Exercise advanced rhythm generation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-877A0036F | Bassline generation | All | P2 | Authorized audio and track features | Exercise bassline generation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-39B38B078 | Smart sound layering | All | P2 | Authorized audio and track features | Exercise smart sound layering in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EC08CD27E | AI Drop Designer | All | P2 | Authorized audio and track features | Exercise aI Drop Designer in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A4A61630A | Scene launching | All | P2 | Authorized audio and track features | Exercise scene launching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Milestone C — Professional Audio

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-33C0E0BE5 | C++ native engine | Advanced | P2 | Audio graph and transport | Exercise c++ native engine in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-690CD90BC | Audio routing | Advanced | P2 | Audio graph and transport | Exercise audio routing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0C01A1770 | Independent headphone output | All | P2 | Audio graph and transport | Exercise independent headphone output in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8BE44A0E0 | Key lock | All | P2 | Audio graph and transport | Exercise key lock in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Local WSOLA pitch compensation with manual/followed tempo. Reference render latency about 101–107 ms, uncompensated. Listening and transient quality remain pending. |
| SK-9EC9A264D | High-quality time stretching | All | P2 | Audio graph and transport | Exercise high-quality time stretching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-54FF6E363 | Multiple decks | All | P2 | Audio graph and transport | Exercise multiple decks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-34B560656 | MIDI Learn | All | P2 | Audio graph and transport | Learn pad or transport notes and crossfader CC, then verify the controller profile after reload. | IMPLEMENTED | Native Electron and Web MIDI. Both decks learn Play, Cue, Sync, hot cues and loop toggle via Note On. Volume, three-band EQ and crossfader learn absolute 7-bit CC. Learning consumes the activating message. |
| SK-FCAE0F0E5 | Advanced scratching | All | P2 | Audio graph and transport | Exercise advanced scratching in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-1CA13FFA4 | Native effects | Advanced | P2 | Audio graph and transport | Exercise native effects in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C30DC055E | Performance reliability benchmarks | All | P2 | Audio graph and transport | Exercise performance reliability benchmarks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Milestone D — Hardware-independent expansion

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-0298672E8 | Mobile controller | All | P2 | Local application state | Exercise mobile controller in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FF9C46602 | Tablet controller | All | P2 | Local application state | Exercise tablet controller in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FEBBBE391 | QR pairing | All | P2 | Local application state | Exercise qR pairing in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A10646753 | Touch controls | All | P2 | Local application state | Exercise touch controls in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-6A3F6B5F9 | Advanced keyboard mapping | All | P2 | Local application state | Exercise advanced keyboard mapping in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FE4A85AAA | Custom macro editor | All | P2 | Local application state | Exercise custom macro editor in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E536D0AB8 | Optional professional hardware support | All | P2 | Local application state | Exercise optional professional hardware support in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Milestone E — Cloud and personalization

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-86A9F0D32 | Spring Boot backend | All | P2 | Storage schema and permissions | Exercise spring Boot backend in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F5F69F11F | User accounts | All | P2 | Storage schema and permissions | Exercise user accounts in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-27D1831E0 | PostgreSQL | All | P2 | Storage schema and permissions | Exercise postgreSQL in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8B0AE7DD4 | Cloud synchronization | All | P2 | Storage schema and permissions | Exercise cloud synchronization in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E66340634 | Optional cloud backups | All | P2 | Storage schema and permissions | Exercise optional cloud backups in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-C07211EDE | Consent-based feedback | All | P2 | Storage schema and permissions | Exercise consent-based feedback in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-3776AC90E | Personalized models | All | P2 | Storage schema and permissions | Exercise personalized models in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-9623129E0 | Optional LLM providers | All | P2 | Storage schema and permissions | Exercise optional LLM providers in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-51C918AA9 | Asynchronous AI jobs | All | P2 | Storage schema and permissions | Exercise asynchronous AI jobs in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Milestone F — Complete professional ecosystem

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-25B52B169 | Multitrack recording | Advanced | P2 | Local application state | Exercise multitrack recording in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2F67D6364 | Retrospective capture | All | P2 | Local application state | Exercise retrospective capture in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-61E5529B5 | Performance replay | All | P2 | Local application state | Exercise performance replay in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E479F213E | Collaborative performances | All | P2 | Local application state | Exercise collaborative performances in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E4823E99D | Audience requests | All | P2 | Local application state | Exercise audience requests in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-8EB06CFB1 | Visuals | All | P2 | Local application state | Exercise visuals in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-FF403D1F4 | Lighting | Advanced | P2 | Local application state | Exercise lighting in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-F2DB9F5A3 | Plugin support | All | P2 | Local application state | Exercise plugin support in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-4BF2E247E | Authorized streaming integrations | All | P2 | Local application state | Exercise authorized streaming integrations in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2E5DFB1CE | Advanced analytics | All | P2 | Local application state | Exercise advanced analytics in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Audio engine tests

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-2DC125242 | Crossfader gain calculations | All | P1 | Audio graph and transport | Exercise crossfader gain calculations in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-85080D00E | Audio parameter bounds | All | P2 | Audio graph and transport | Exercise audio parameter bounds in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0C8EDDEAC | Playback state transitions | All | P2 | Audio graph and transport | Exercise playback state transitions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-E47C141C1 | Seek and resume behavior | All | P2 | Audio graph and transport | Exercise seek and resume behavior in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-03BC5F197 | Tempo calculations | All | P1 | Audio graph and transport | Exercise tempo calculations in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-AD1E62192 | Loop boundaries | All | P1 | Audio graph and transport | Exercise loop boundaries in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-610E2879F | Sample scheduling | All | P1 | Audio graph and transport | Exercise sample scheduling in its target workflow and verify the outcome after repeat use. | PARTIAL | Initial two-deck local workflow. |
| SK-33C228F74 | Beat scheduling | All | P1 | Audio graph and transport | Exercise beat scheduling in its target workflow and verify the outcome after repeat use. | PARTIAL | Initial two-deck local workflow. |
| SK-4CC0E4E35 | Master clock calculations | All | P1 | Audio graph and transport | Exercise master clock calculations in its target workflow and verify the outcome after repeat use. | PARTIAL | Initial two-deck local workflow. |
| SK-1D316AA5C | Audio node disposal | All | P2 | Audio graph and transport | Exercise audio node disposal in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-68972F024 | Concurrent track loading | All | P2 | Audio graph and transport | Exercise concurrent track loading in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-CBA5580F1 | Resource cleanup | All | P2 | Audio graph and transport | Exercise resource cleanup in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## AI and analysis tests

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-B582CEA31 | BPM estimation on known synthetic audio | All | P2 | Authorized audio and track features | Exercise bPM estimation on known synthetic audio in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-AABF4A92E | Key estimation on known musical material | All | P2 | Authorized audio and track features | Exercise key estimation on known musical material in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-58929FCCA | Compatibility score calculations | All | P1 | Authorized audio and track features | Exercise compatibility score calculations in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-990B52F83 | Missing-feature handling | All | P2 | Authorized audio and track features | Exercise missing-feature handling in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B6CA39BD8 | Candidate ranking | All | P1 | Authorized audio and track features | Exercise candidate ranking in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-1C0AF792B | Beat pattern generation | All | P1 | Authorized audio and track features | Exercise beat pattern generation in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-B23F7A208 | Deterministic seeded output | All | P1 | Authorized audio and track features | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | One bar, sixteen fixed synthetic voices. |
| SK-3A45D56E7 | Structured command validation | All | P2 | Authorized audio and track features | Exercise structured command validation in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-BE81A800C | Recommendation explanations | All | P1 | Authorized audio and track features | Exercise recommendation explanations in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-6D4AFE296 | Model failure handling | All | P2 | Authorized audio and track features | Exercise model failure handling in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Application tests

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-7C03C2EE1 | Import audio | All | P2 | Local application state | Exercise import audio in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B07E26A65 | Load tracks into both decks | All | P2 | Local application state | Exercise load tracks into both decks in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-B92C9E32D | Playback controls | All | P1 | Local application state | Exercise playback controls in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-68191E085 | Mode switching | All | P1 | Local application state | Exercise mode switching in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-05E68A412 | Persistence | All | P2 | Local application state | Exercise persistence in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-98FF825D8 | Keyboard shortcuts | All | P1 | Local application state | Exercise keyboard shortcuts in its target workflow and verify the outcome after repeat use. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-7B581C93F | Input focus handling | All | P1 | Local application state | Trigger the mapped command, then type in search and confirm the deck state stays stable. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-1F5DEBF05 | Interactive lessons | Basic | P1 | Local application state | Perform the relevant exercise with a local track and reopen the app to confirm saved progress. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-43A6DD7AF | Pattern editing | All | P1 | Local application state | Select a preset, change a step, trigger a pad, and render a repeatable nonzero beat over a deck. | IMPLEMENTED | Initial two-deck local workflow. |
| SK-4D79715DE | Error states | All | P2 | Local application state | Exercise error states in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-EB67019F5 | Offline functionality | All | P2 | Local application state | Exercise offline functionality in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Performance tests

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-8779C6D0C | Large-library rendering | All | P2 | Local application state | Exercise large-library rendering in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-0C02D75AB | Repeated play/pause/seek | All | P2 | Local application state | Exercise repeated play/pause/seek in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-13B67BCDB | Background analysis during playback | All | P2 | Local application state | Exercise background analysis during playback in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-A1A6C15F4 | Multiple simultaneous samples | All | P2 | Local application state | Exercise multiple simultaneous samples in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D7ECEF367 | Memory usage | All | P2 | Local application state | Exercise memory usage in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-2DD8F2247 | Long-running sessions | All | P2 | Local application state | Exercise long-running sessions in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-60E8F3459 | Mode switching during playback | All | P2 | Local application state | Exercise mode switching during playback in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |
| SK-D2DE60365 | Resource cleanup | All | P2 | Local application state | Exercise resource cleanup in its target workflow and verify the outcome after repeat use. | PLANNED | Reserved for the roadmap milestone. |

## Manual audio tests

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-3D537AE47 | Hear music from Deck A | All | P2 | Audio graph and transport | Exercise hear music from Deck A in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |
| SK-D37BDF761 | Hear music from Deck B | All | P2 | Audio graph and transport | Exercise hear music from Deck B in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |
| SK-A20C2ED86 | Hear both decks simultaneously | All | P2 | Audio graph and transport | Exercise hear both decks simultaneously in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |
| SK-B77A52959 | Hear crossfader changes | All | P2 | Audio graph and transport | Exercise hear crossfader changes in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |
| SK-F7E5C1BF5 | Hear EQ changes | All | P2 | Audio graph and transport | Exercise hear EQ changes in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |
| SK-85F30F919 | Hear filters and effects | All | P2 | Audio graph and transport | Exercise hear filters and effects in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |
| SK-12A205F87 | Hear drum pad sounds | All | P2 | Audio graph and transport | Exercise hear drum pad sounds in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |
| SK-66A82E4BA | Hear sequencer output | All | P2 | Audio graph and transport | Exercise hear sequencer output in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |
| SK-7417996FF | Hear a synchronized beat over music | All | P2 | Audio graph and transport | Exercise hear a synchronized beat over music in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |
| SK-9554E2562 | Verify pause, resume and looping | All | P2 | Audio graph and transport | Exercise verify pause, resume and looping in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |
| SK-278A9C49F | Verify playback during interface mode switching | All | P2 | Audio graph and transport | Exercise verify playback during interface mode switching in its target workflow and verify the outcome after repeat use. | PLANNED | Human listening on target output hardware is pending. |

## 21. Acceptance criteria for the initial draft

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-DFAB7111C | Launch smallkan on my computer | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-4E2A19B41 | Use it without external DJ hardware | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-BFB18B6AF | Switch between Basic, Intermediate and Advanced interfaces | Basic | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | PARTIAL | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-8C4B9C8A2 | Load the built-in practice tracks | Basic | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-2B51C3FC9 | Import my own authorized songs | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-3D3E3D166 | Load songs into Deck A and Deck B | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-C5CC15909 | Play both songs independently | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-276E0C8B8 | See real waveforms | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-76BA85F44 | Understand the detected BPM | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | PARTIAL | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-60AEA42DA | Adjust tempo | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-7C7E973E9 | Use a crossfader | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-6801538B6 | Adjust EQ and hear the difference | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-E21F93919 | Create loops and hot cues | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-69C4BB282 | Receive meaningful song compatibility suggestions | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | PARTIAL | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-1A9154AE8 | Receive a basic transition plan | Basic | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-335C59045 | Play drum pads using my keyboard | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-B0B04EA5A | Create my own drum rhythm | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-71EB787B9 | Generate an editable beat pattern | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-6C5C0150E | Play the beat over a song | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-5D8DD670E | Follow interactive DJ lessons | Basic | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | PARTIAL | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-8E4AE1D63 | Complete my first guided mix | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | PARTIAL | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-2103C0585 | Continue using core features offline | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-070145387 | Save and restore supported settings and patterns | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | IMPLEMENTED | Initial local two-deck workflow. See README for coverage and platform limits. |
| SK-3824B6A20 | See the implementation status of all planned features | All | P0 | Local application state | Complete this acceptance journey from a new desktop profile. | PARTIAL | Initial local two-deck workflow. See README for coverage and platform limits. |

## Cross-cutting requirements

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-OFF | Offline two-song mix with a live beat | All | P1 | Local engine and application state | Play both original tracks and the sequencer without connectivity. | IMPLEMENTED | Requires installed runtime. |
| SK-MODE | Experience level and assistance can change independently during playback | All | P1 | Local engine and application state | Change both selectors while a deck advances. | IMPLEMENTED | Advanced mode exposes additional controls on the same two decks. |
| SK-AUTO | Automix selects and transitions within configured limits | All | P1 | Local engine and application state | Apply queue, rights and speed constraints across a complete set. | PARTIAL | Sequential progression plus preloaded alternating deck boundaries and 2/4-second fades with key-lock compensation. Compatible following decks match beat phase. Opt-in phrase alignment uses detected structural changes on compatible grids. Intelligent selection remains planned. |
| SK-GRAPH | Sparse genre-bridge path search | All | P1 | Local engine and application state | Return a bounded authorized route between distant genres. | PLANNED | Local ranking currently evaluates one transition. |
| SK-GRID | Manual grid origin and downbeat correction | All | P1 | Local engine and application state | Correct a displaced first beat and persist the updated grid. | IMPLEMENTED | Persistent BPM and first-downbeat editor for constant-tempo 4/4. Existing loops retain their region. |
| SK-RIGHTS | Separate metadata, playback, analysis, remix and export permissions per provider | All | P1 | Local engine and application state | Reject each unsupported action for a rights-restricted provider. | PLANNED | Local authorized imports and original scores only. |
| SK-LLM | Validated conversational tool planning | All | P1 | Local engine and application state | Preview and approve an authorized tool plan and reject arbitrary actions. | PLANNED | Current copilot provides contextual cards. |
| SK-NATIVE | Cross-engine Web Audio/native compatibility | All | P1 | Local engine and application state | Compare reference renders, timing and transport state across engines. | PLANNED | Web Audio runs today. |
| SK-BUS | Source-tagged command envelopes and execution results | All | P1 | Local engine and application state | Verify keyboard and UI operations share typed commands and validated bounds. | PARTIAL | Event history, replay, MIDI and remote sources remain planned. |
| SK-GUARD | Graceful operation during analysis and network failure | All | P1 | Local engine and application state | Mix local audio while Python is unavailable. | PARTIAL | User can manually supply BPM and key. Automatic retry remains planned. |
| SK-MOBILE | Authenticated mobile command-only controller | All | P1 | Local engine and application state | Pair, trigger a local command, then revoke the device. | PLANNED | Desktop inputs only. |
| SK-MODEL | Optional managed models and licensing checks | All | P1 | Local engine and application state | Evaluate an approved model on licensed independent examples. | RESEARCH_REQUIRED | No model downloads in draft. |
| SK-MANUAL | Manual takeover of a running transition | All | P1 | Local engine and application state | Move the crossfader during a blend and verify automation cancels. | IMPLEMENTED | One A-to-B macro. |
| SK-LEARN | Real control-driven first mix with saved progress | All | P1 | Local engine and application state | Complete all eleven action predicates using real audio commands. | IMPLEMENTED | Authored course and four-four practice material. |

## Reliability and analysis recovery milestone

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-JOB-RECOVERY | Recover and retry interrupted analysis | All | P0 | Persistent local track metadata and serialized analysis queue | Interrupt a job, reopen, retry after worker failure and verify manual corrections survive | IMPLEMENTED | Explicit retry starts a run with up to three worker attempts and 1/2 second backoff. Pending, running and waiting jobs support cancellation. |
| SK-PLAYBACK-STRESS | Playback lifecycle regression test | All | P0 | Web Audio and Playwright | Exercise 60 transport cycles, wrapped loops, concurrent loads, failed decode and resource disposal | IMPLEMENTED | Two-minute dual-deck/sequence soak with measured output checks. Hardware latency and full-set listening remain pending. |

## Analysis cancellation and bounded retries

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-JOB-CANCEL | Cancel pending, active and waiting analysis | All | P0 | Abort signals, worker termination and guarded native IPC | Cancel work and confirm late results are discarded, then restart successfully | IMPLEMENTED | Decode and offline rendering finish their current operation before cancellation takes effect. |
| SK-JOB-RETRY | Automatic worker retries | All | P0 | Persisted job attempts and serial queue | Fail a worker, recover without another click, and cap persistent failures at three attempts | IMPLEMENTED | 1 and 2 second backoff. File/decode failures stop immediately. Restart requires explicit recovery. |
| SK-SOAK-120 | Longer playback regression | All | P0 | Web Audio and Playwright | Run two decks and sequencer for 120 seconds with clock, loop and output checks | IMPLEMENTED | Configurable up to one hour. Hardware and subjective listening remain pending. |

## Dynamic grids and interruption diagnostics

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-DYNAMIC-MAP | Manual tempo-change maps | All | P0 | Shared grid integration and inverse map | Save tempo changes, reload, verify loop boundaries and instantaneous tempo/phase sync | IMPLEMENTED | Up to 64 piecewise-constant tempo changes in 4/4. Master-rate following and bounded automatic estimation are available. Smooth ramps and key lock remain planned. |
| SK-DIAGNOSTICS | Audio interruption observations | All | P0 | Context states, audio clock and scheduler deadlines | Induce suspension and scheduler delay, inspect bounded events and reset | IMPLEMENTED | Potential software interruption causes. Hardware underrun counts require native integration. |
| SK-SOAK-300 | Five-minute playback regression | All | P0 | Dynamic grids, diagnostics and real Web Audio | Run dual decks and sequence with repeated signal and loop checks | IMPLEMENTED | Verified for 300.1 seconds with 1191/1191 nonzero output checks. Hardware and full-set listening remain pending. |

## Automatic tempo estimates and continuous following

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-TEMPO-DETECT | Automatic tempo-change estimation | All | P0 | Desktop Python low-band onset analysis | Import known variable-tempo WAV and compare stored changes with its score | PARTIAL | First 90 seconds, 65–185 BPM, sustained regular pulses. General music validation and smooth ramps remain open. |
| SK-CONTINUOUS-FOLLOW | Continuous following of shared master BPM | All | P0 | Piecewise grid, AudioParam scheduling and authoritative rate-plan cursor | Follow both looping decks, cross tempo nodes, change master tempo and verify beat phase and rendered pulse timing | IMPLEMENTED | ±25% rate bound. Pitch changes with rate. Bounded look-ahead can be exhausted by long UI stalls. |
| SK-SOAK-600 | Ten-minute continuous-following regression | All | P0 | Real Web Audio, output meter and phase checks | Run following decks and sequencer through master changes, then verify takeover and cleanup | IMPLEMENTED | Verified for 600.1 seconds, 2344/2344 nonzero output checks, with no phase failures or follower deadline misses. Hardware and listening checks remain pending. |

## Key lock and complex rhythms

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-KEY-LOCK | Pitch-preserving deck playback | All | P0 | Local SoundTouchJS AudioWorklet | Render stereo tones at changed rates and verify pitch, control bypass and processor cleanup | IMPLEMENTED | Added buffering latency, warm-up on seek/toggle, transient artifacts and listening validation pending. |
| SK-COMPLEX-TEMPO | Missing/syncopated pulse tempo fallback | All | P0 | Windowed multi-lag onset analysis | Recover fixture tempo changes with swung hats, missing kicks and ghost notes; avoid constant-track false changes | PARTIAL | Synthetic fixtures validated. First 90 seconds and 65–185 BPM. General music validation remains open. |
| SK-SOAK-900 | Fifteen-minute key-lock/following regression | All | P0 | Worklet metrics and existing audio soak | Verify signal, phase, loops, processor supply and disposal with two locked decks | IMPLEMENTED | Verified for 900.2 seconds with 3572/3572 signal checks. DSP short blocks 2/116 across 337500 blocks per deck. Startup delay and listening validation remain open. |

## Multi-bar Beat Lab and learning rhythm controls

| ID | Feature | Level | Priority | Dependencies | Acceptance check | Status | Limitation |
|---|---|---|---|---|---|---|---|
| SK-BEAT-64 | 16/32/64-step pattern editing | All | P0 | Pattern normalization and shared transport | Edit bar four, shorten and expand, save/reopen and hear the late-bar note | IMPLEMENTED | Four-bar maximum. Hidden bars retain notes. |
| SK-SWING | Live swing delay | All | P0 | AudioContext step scheduling | Verify long/short intervals, save the setting and edit it during playback without duplicate due steps | IMPLEMENTED | Alternating sixteenth delay 0–50%. Per-instrument groove and microtiming remain planned. |
| SK-METRONOME | Independent master-clock metronome | All | P0 | Shared scheduler and original click buffers | Hear quarter-note clicks, stop the pattern while clicking continues, then stop and dispose | IMPLEMENTED | Master output and recordings include the click. Independent cue routing remains planned. |
| SK-RECENT-STARTS | Recently played tracks | All | P1 | Explicit audio transport start events | Start, resume and reload; verify newest unique track and deck/time | IMPLEMENTED | Latest explicit start per distinct track, bounded to 100; deck and local timestamp persist across restart. |
| SK-QUEUE-AUTO | Automatic queue progression | All | P0 | Natural source endings and revisioned queue head | Advance a real ended deck, cancel pending decode, fail a load and restart | IMPLEMENTED | Opt-in on one deck, off after restart, stops on failure/empty queue; loading gaps possible. |
| SK-TEXT-PLAYLIST | M3U/PLS local playlist exchange | All | P1 | Bounded parser, explicit media selection and native exporter | Resolve an external reference and round-trip both formats through browser and Electron | IMPLEMENTED | UTF-8, 1 MiB/2,000 entries; no streams/UNC/HLS. Smart lists export snapshots. |
| SK-FULL-20M | Full twenty-minute playback qualification | All | P0 | Immutable audio harness and clock/signal diagnostics | Complete the full interval with retained evidence and inspect timing faults | PARTIAL | One clean 1,200.1-second run passed 4,761/4,761 probes and zero timing faults; committed evidence. Prior intermittent failures remain unexplained; repeated/device qualification pending. |

| SK-CLOCK-EVIDENCE | Clock observation history and explicit resume | All | P0 | Existing context and bounded diagnostic samples | Verify bounded snapshot isolation and resume after suspension without losing transport | IMPLEMENTED | Latest 120 observations. Active playback tries automatic recovery after three frozen intervals. Resume audio remains available to retry manually. Both preserve the graph and verify new clock advance. |

| SK-START-READY | Bounded backend readiness before deck start | All | P0 | AudioContext resume and measured currentTime | Delay/freeze resume and clock, reject closed state and verify real playback | IMPLEMENTED | Shared 1.5-second deadline includes resume itself; failed readiness does not start the source. Pause remains immediate. |

| SK-PRELOAD | Preloaded queue handoffs | All | P0 | One decoded head, exact queue consumption and shared AudioContext | Verify audible source boundary, automatic blend, alternating ownership and cancellation | IMPLEMENTED | Zero-overlap or 2/4-second fade with optional key lock and master following. Requires an idle destination and a non-looping source. Unsupported grids and missed preparation deadlines stop progression and retain the queue head. |

| SK-RHYTHM-REFILL | Immediate rhythm refill after live edits | All | P0 | Shared consumed-step scheduler | Freeze interval callbacks, edit just before a boundary and verify future notes are queued immediately | IMPLEMENTED | Old behavior reproducibly leaves the look-ahead empty; new behavior fills it in the edit call. Timing thresholds unchanged. |

| SK-STEP-DYNAMICS | Per-step velocity and probability | All | P1 | Shared sequencer and normalized saved pattern | Verify source gain, chance endpoints, deterministic replan and saved hidden-bar values | IMPLEMENTED | Manual step controls with uint32 chance seed and recorded MIDI velocity. Performance replay remains planned. |

| SK-PAD-OVERDUB | Quantized pad recording | All | P1 | Active sequencer and shared command path | Record pad/key hits, stop, save/reopen and verify loop-wrapped quantization | IMPLEMENTED | Nearest swung sixteenth, note overdub; full velocity/chance on recorded cell. Optional four-beat count-in on the shared master clock. Erase removes the quantized note. Replace clears the touched voice in the active loop on the first tap. Undo keeps up to 64 recording edits. Input compensation remains future work. |
| SK-INSTRUMENT-DELAY | Per-instrument microtiming | All | P1 | Audio-clock scheduling and normalized pattern | Verify early and late source timestamps and committed-hit preservation across edits | IMPLEMENTED | Signed ±50 ms offsets saved per voice. Pads and metronome keep their timing. |

| SK-HANDOFF-KEY-LOCK | Pitch-preserving preloaded queue transitions | All | P0 | Web Audio and SoundTouchJS | Maintain active key lock through gapless handoffs and crossfades with a primed incoming processor and a drained outgoing tail | IMPLEMENTED | The rendered deck mix is checked for silent audio blocks with dynamic tempo following active. Physical listening remains a separate check. |
| SK-HANDOFF-PHASE | Beat-phase alignment in preloaded handoffs | All | P0 | Deck beatgrids, native rate plan and key-lock latency | Match outgoing and incoming phase at gapless and faded boundaries and verify rendered beat markers during overlaps | IMPLEMENTED | Uses the first matching phase on the incoming following deck when both grids have a first beat. Track start is the fallback for unavailable cues. |
| SK-PHRASE-MARKERS | Estimated phrase markers and seek | All | P1 | Decoded audio, deck waveforms and seek command | Display estimated markers on both waveforms and seek to a detected boundary | IMPLEMENTED | The deck exposes timestamps from the same cached analysis used by the queue. |
| SK-LIVE-CLIPS | Quantized one-shot and loop launch | All | P1 | Imported pad WAVs and shared audio clock | Launch over playing decks and retain loops across a scene change | IMPLEMENTED | Next beat at original speed for one-shots. Next bar with 1/2/4-bar tempo-fitted loops and optional key lock. Cancel and stop are per pad. |
| SK-MIDI-LIVE-PERFORMANCE | MIDI Learn for live clips and scenes | All | P1 | Local controller profiles and performance transport | Learn separate launch and stop notes for WAV pads and launch a saved scene by name | IMPLEMENTED | Note On commands retain clip launch mode, Key lock and next-bar scene switching. Profile exchange supports older mappings. |
| SK-LIVE-LOOP-KEY-LOCK | Live-loop pitch preservation | All | P1 | Native loop and local SoundTouchJS worklet | Verify original pitch after a master tempo edit and retain the loop through a scene switch | IMPLEMENTED | Opt-in for new loops. Supports rates from 0.75× to 1.25× and compensates worklet startup at the launch boundary. |
| SK-LIVE-SCENES | One-touch live arrangement launch | All | P1 | Named arrangements and the shared audio clock | Launch saved arrangements from dedicated scene buttons on the next bar | IMPLEMENTED | Shows queued and playing scenes. Uses existing saved mixes and automation. |
| SK-LIVE-DROP | Beat Lab live build and drop | All | P1 | Shared audio clock and pad assignments | Queue and cancel a rising roll and a downbeat impact using the active Snare and Impact samples | IMPLEMENTED | Next-bar impact and one-bar buildup layer over the existing mix. Added Breakbeat, UK funky, Jersey club and Amapiano presets. |
| SK-LIVE-SET-SOAK | Repeated live-set transition verification | All | P0 | Real audio engine and preloaded queue controller | Complete 35 audio-clock minutes with repeated gapless handoffs and 2/4-second fades | IMPLEMENTED | Unmuted Chromium passed 2,100.02 seconds and 174 transitions on built-in speakers. Earlier physical failures coincided with Bluetooth routing changes. Bluetooth qualification remains open. |
| SK-LIVE-SET-CI | Scheduled live-set playback qualification | CI | P0 | GitHub Actions, Chromium silent sink and real audio engine | Run for 35 audio-clock minutes with Beat Lab, changing tempo maps, key lock, beat- and phrase-aligned handoffs and fades, and simulated MIDI clip and scene commands | IMPLEMENTED | Weekly and manual workflow runs save timing, output, transition, key-lock and MIDI cycle diagnostics. Physical output is verified separately. |
| SK-BROWSER-DEMO | Hosted browser demo | Web | P1 | GitHub Actions, GitHub Pages and Web Audio | Load the practice tracks, play both decks, run Beat Lab and open the desktop release from the header | IMPLEMENTED | The tab uses the Smallkan logo. Imports and sessions stay in the browser. Native MIDI, SQLite and Python analysis use the desktop app. |

| SK-MIDI-PICKUP | MIDI pickup for continuous mixer controls | All | P1 | Saved MIDI profiles and shared mixer commands | Verify mismatched input waits, crossing engages, and a software edit re-arms pickup | IMPLEMENTED | Optional global preference for learned volume, EQ, and crossfader absolute CC. |

| SK-MIDI-INPUT-OFFSET | MIDI pad input-latency calibration | All | P1 | Metronome audio clock and per-controller profile | Record a known delayed hit and verify corrected grid placement with immediate monitor timing | IMPLEMENTED | Eight-tap median, ±150 ms correction and per-controller reset. Includes the output path and tap timing. |
