import { NAIROBI_NODES, NAIROBI_EDGES } from './data.js';

const PROFILES = new Set(['wheelchair', 'low-vision', 'low-sensory', 'low-stamina']);

export function buildGraph() {
  const graph = new Map(NAIROBI_NODES.map(node => [node.id, []]));
  for (const edge of NAIROBI_EDGES) {
    if (!graph.has(edge.from) || !graph.has(edge.to)) continue;
    graph.get(edge.from).push({ ...edge, from: edge.from, to: edge.to });
    graph.get(edge.to).push({ ...edge, from: edge.to, to: edge.from });
  }
  return graph;
}

export function calculateRoute(origin, destination, profile) {
  if (!PROFILES.has(profile) || origin === destination) return null;
  const graph = buildGraph();
  if (!graph.has(origin) || !graph.has(destination)) return null;
  const distances = new Map([...graph.keys()].map(id => [id, Infinity]));
  const previous = new Map();
  const pending = new Set(graph.keys());
  distances.set(origin, 0);

  while (pending.size) {
    let current = null;
    let bestDistance = Infinity;
    for (const id of pending) {
      if (distances.get(id) < bestDistance) { current = id; bestDistance = distances.get(id); }
    }
    if (current === null) break;
    if (current === destination) break;
    pending.delete(current);

    for (const edge of graph.get(current)) {
      if (!pending.has(edge.to)) continue;
      const weight = edgeWeight(edge, profile);
      if (!Number.isFinite(weight)) continue;
      const candidate = bestDistance + weight;
      if (candidate < distances.get(edge.to)) {
        distances.set(edge.to, candidate);
        previous.set(edge.to, { id: current, edge });
      }
    }
  }
  if (!Number.isFinite(distances.get(destination))) return null;
  const edges = [];
  let cursor = destination;
  while (cursor !== origin) {
    const step = previous.get(cursor);
    if (!step) return null;
    edges.unshift(step.edge);
    cursor = step.id;
  }
  return { edges, distance: edges.reduce((total, edge) => total + edge.meters, 0), score: distances.get(destination), profile, origin, destination };
}

function edgeWeight(edge, profile) {
  const multiplier = weightMultiplier(edge, profile);
  return Number.isFinite(multiplier) ? edge.meters * multiplier : Infinity;
}
function weightMultiplier(edge, profile) {
  let multiplier = 1;
  if (profile === 'wheelchair') {
    if (edge.stairs || edge.stepCm > 5 || edge.gradient > 8) return Infinity;
    if (edge.surface === 'unpaved_dirt') multiplier *= 3.5;
    if (edge.drain) multiplier *= 5;
  } else if (profile === 'low-vision') {
    if (!edge.tactile) multiplier *= 2.8;
    if (edge.surface !== 'paved_smooth') multiplier *= 1.8;
  } else if (profile === 'low-sensory') {
    multiplier *= 1 + Math.max(0, edge.decibels - 55) / 40 + (edge.crowd || 0) * 0.18;
  } else if (profile === 'low-stamina') {
    if (!edge.shade) multiplier *= 1.45;
    if (!edge.seating) multiplier *= 1.35;
    if (edge.gradient > 5) multiplier *= 1.5;
  }
  return multiplier;
}
