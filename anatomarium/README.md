# Anatomarium — Phase 1.2
A touch-friendly SVG facial construction studio. No dependencies, no server, no telemetry. Character projects are stored locally in the browser; export JSON backups before clearing browser data. The reference is a provisional artistic model, not an anatomically validated measurement standard.

## Reference models
- **Neutral study 0.1.0**: original head and original renderer, preserved for reproducibility.
- **Refined neutral study 0.2.0**: narrower rounded cranium, cheek/temple transition, defined jaw and compact rounded chin; anatomically positioned ears with a subtle helix and inner fold. Original hand-authored SVG curves inspired by two sculpt references; no reference images are distributed.
- New workspaces open 0.2.0. Saved projects keep their active reference, head shape, features, and guide settings, and acquire the new built-in model automatically. Select **Try refined head** or use the Reference tab to switch only the reference. **Use reference shape** explicitly copies the selected reference's geometry to the character; its separate features stay in place.
- Reference/character geometry now optionally carries a silhouette key (missing or legacy-v1 = original; refined-v2 = new). This keeps schema 1 imports compatible. Guide values are unchanged and remain provisional.

## Use
Open the Pages URL in Safari. The reference is on the left; the separate character is on the right. Pick a layer, add it to the character, adjust its normalized position, scale, rotation, or curve. Test on reference makes a temporary independent copy; edit that copy and optionally apply it back. The diagnostic reports vertical anchor position against either the neutral or expression range. It is not a full shape or anatomical check.

Reference tab: select earlier versions, import/export a reference JSON, or version a guide-range change. Export a reference JSON as a template for replacing geometry and guides; assign a new version before import. Head tab changes only the character geometry. Coordinates are normalized percentages of the locally scaled head bounding space (x right, y down); the head silhouette is parametric and ears lie outside this space.

## Architecture
- anatomy.js: built-in reference and version identity, calibration data
- model.js: versioned project schema, independent features, validation, calibration snapshots
- svg.js: pure SVG rendering
- app.js: UI, local persistence, JSON interchange
- manifest.webmanifest / sw.js: scoped installable, offline web app

Serve this folder over HTTPS or local HTTP (e.g. `python -m http.server 8000`). On iPad, open in Safari and use Share → Add to Home Screen. No 3D UI or engine in Phase 1; data and rendering are separated for future expansion. Imported reference geometry currently supports parametric head shapes, not arbitrary SVG paths. Features are stylized starter assets, not production drawings.

## Tests
`node --test tests/model.test.mjs` (Node 22+). Browser smoke testing is a separate deployment check; the local Chromium executable was unavailable at build time.

## Horizontal proportions (1.2)
Select Eyes or Eyebrows and enable Guides. Six ticks divide the estimated temple span into fifths. The two solid segments mark the eye widths. This is a frontal drawing convention, using 94% of nominal head width for refined and 97% for legacy heads, independent of ear width. It does not measure a custom outline or score anatomy.

New projects start with eyes and brows at 63% scale. Existing layers retain their scale even when resizing the head. **Fit scale to face width** recalculates the selected character layer's scale without moving it. **Reset feature** also recenters and clears rotation and curvature. The guide stays at the reference's default eye height.
