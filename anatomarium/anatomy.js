// Reference geometry and calibration are data, not editor logic.
// Coordinates in the SVG are normalized to a 100 × 100 head bounding box.
export const legacyReference = {
  id: 'anatomarium-neutral', version: '0.1.0', name: 'Neutral study',
  note: 'Provisional artistic guide, not a population-based anatomical standard.',
  geometry: { width: .82, jaw: .68, chin: .34, height: 1 },
  guides: {
    brows: { label: 'Eyebrows', neutral: [33,43], expression: [24,51], default: 38 },
    eyes: { label: 'Eyes', neutral: [44,53], expression: [41,56], default: 49 },
    nose: { label: 'Nose base', neutral: [67,75], expression: [64,78], default: 71 },
    mouth: { label: 'Mouth', neutral: [79,87], expression: [74,92], default: 83 }
  }
};
// The old data remains byte-for-byte equivalent; its missing silhouette selects legacy rendering.
// Version 0.2 is an original stylized study inspired by frontal and profile sculpt references.
export const defaultReference = {
  ...legacyReference,
  version: '0.2.0',
  name: 'Refined neutral study',
  note: 'Original stylized frontal study inspired by sculpt references. Guide ranges remain provisional.',
  geometry: { width: .69, jaw: .60, chin: .25, height: 1, silhouette: 'refined-v2' },
  guides: JSON.parse(JSON.stringify(legacyReference.guides))
};
export const builtInReferences = [legacyReference, defaultReference];
export const referenceKey = r => r.id+'@'+r.version;

// Approximate temple span at the neutral eye line, excluding ears.
export const eyeLineWidth = g => 100*g.width*(g.silhouette==='refined-v2' ? .94 : .97);
// The paired eye and brow paths both span 62 units before scaling.
// In a five-part frontal study they occupy the central three fifths.
export const eyePairScale = g => Math.round(100*eyeLineWidth(g)*.6/62);
