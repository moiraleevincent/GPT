// Reference geometry and calibration are data, not editor logic.
// Coordinates in the SVG are normalized to a 100 × 100 head bounding box.
export const defaultReference = {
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
export const referenceKey = r => r.id+'@'+r.version;
