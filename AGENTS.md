# Working in this repository

Read README.md, PROJECT_BRIEF.md and SOURCE_DATA.md before changing the model. Keep documentation and status updates focused on this repository. Use only local assets at runtime.

- Keep plan data in data/, rendering in src/site.ts and src/viewer.ts, and controls in src/main.tsx. Extract focused modules as the scene grows.
- Preserve sheet references, stable IDs and explicit units. Scope IDs by condition and equipment type. Document assumptions separately from plan facts.
- Keep the initial experience static-host friendly. Avoid raw LiDAR, binary scene files and committed build outputs. Retain attribution when adapting data.
- Match verification to the change. Skip builds and browser tests for documentation alone. For local visual trials, inspect the affected desktop views. Batch small edits, then run the relevant checks once. See README.md for commands, including npm run test:parking.
- Run the full suite before merging viewer changes or after broad changes to shared behavior. Keep existing automated mobile coverage. Compare altered plan geometry with the sheets and update tests for deliberate data revisions.
- Keep the desktop review steps in README.md and asset preparation notes in SOURCE_DATA.md current when visual work changes. Keep local development independent of publishing.
