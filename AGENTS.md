# Working on smallkan

- Preserve the full product scope in docs/PRODUCT_REQUIREMENTS.md and docs/FEATURE_MATRIX.md. Update feature rows with each implementation change.
- Use the normal library, controller, command and audio entry points. Keep playback independent of views, Python, networking and AI.
- Derive waveforms, metering, time, recommendations and learning events from real inputs. Keep unsupported analysis fields unknown. Describe estimates and their limits.
- Preserve working behavior. Cover concurrent loading, transport edges, saved data compatibility, offline operation and resource cleanup when touching those areas.
- Use strict TypeScript and bounded local IPC. Treat imported data as untrusted. Keep original media intact. Verify asset and dependency licenses.
- Run build, lint, Vitest, Python DSP tests and relevant Playwright flows. Record device listening checks separately.
- Only add modules with working code. Update README setup and limitations when runtime requirements change.
