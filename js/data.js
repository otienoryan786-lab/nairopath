/**
 * NAIROPATH GEOGRAPHIC & ACCESSIBILITY GRAPH DATASET
 * Pre-configured nodes and micro-accessibility vectors for Nairobi CBD
 */

export const NAIROBI_NODES = [
  { id: 'node_knh', name: 'KNH Main Terminus (Ngong Rd)' },
  { id: 'node_railway', name: 'Nairobi Central Railway Station' },
  { id: 'node_archives', name: 'Kenya National Archives (Tom Mboya St)' },
  { id: 'node_ambassadeur', name: 'Ambassadeur Bus Stage' },
  { id: 'node_uon', name: 'University of Nairobi Main Campus Gate' }
];

export const NAIROBI_EDGES = [
  {
    from: 'node_knh',
    to: 'node_railway',
    distanceMeters: 2400,
    surface: 'paved_smooth',
    stepHeightCm: 0,
    hasStairs: false,
    ambientDecibels: 65,
    crowdDensityScore: 3,
    hasTactilePaving: true,
    hasUnprotectedDrains: false,
    description: 'Board Super Metro Electric Bus at KNH Gate. Level low-floor boarding available.'
  },
  {
    from: 'node_railway',
    to: 'node_archives',
    distanceMeters: 850,
    surface: 'broken_pavement',
    stepHeightCm: 15,
    hasStairs: false,
    ambientDecibels: 88,
    crowdDensityScore: 9,
    hasTactilePaving: false,
    hasUnprotectedDrains: true,
    description: 'Walk along Haile Selassie Ave to Tom Mboya St. CAUTION: High crowd density & open drainage slabs near market stalls.'
  },
  {
    from: 'node_archives',
    to: 'node_ambassadeur',
    distanceMeters: 180,
    surface: 'paved_smooth',
    stepHeightCm: 2,
    hasStairs: false,
    ambientDecibels: 92,
    crowdDensityScore: 10,
    hasTactilePaving: false,
    hasUnprotectedDrains: false,
    description: 'Cross Moi Avenue at designated zebra crossing. High vehicular traffic.'
  },
  {
    from: 'node_ambassadeur',
    to: 'node_uon',
    distanceMeters: 1100,
    surface: 'paved_smooth',
    stepHeightCm: 0,
    hasStairs: false,
    ambientDecibels: 55,
    crowdDensityScore: 4,
    hasTactilePaving: true,
    hasUnprotectedDrains: false,
    description: 'Walk North along University Way. Continuous paved sidewalk with ramped kerb cutouts.'
  }
];