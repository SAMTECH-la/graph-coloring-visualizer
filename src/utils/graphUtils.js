/**
 * graphUtils.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Utility helpers for graph generation and manipulation.
 */

// ─── COLOR PALETTE ────────────────────────────────────────────────────────────

/** Ten visually distinct colors used for node coloring. */
export const COLOR_PALETTE = [
  '#ef4444', // red
  '#3b82f6', // blue
  '#22c55e', // green
  '#f59e0b', // amber
  '#a855f7', // purple
  '#14b8a6', // teal
  '#f97316', // orange
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
];

/** Default fill for an uncolored node. */
export const UNCOLORED_FILL = '#2d3154';

/**
 * Returns the palette color for index `i`, cycling if i ≥ palette length.
 * Returns UNCOLORED_FILL if i is negative or undefined.
 */
export function getColor(i) {
  if (i == null || i < 0) return UNCOLORED_FILL;
  return COLOR_PALETTE[i % COLOR_PALETTE.length];
}

// ─── RANDOM GRAPH ─────────────────────────────────────────────────────────────

/**
 * Generates a random graph.
 * @param {number} nodeCount  – how many nodes
 * @param {number} edgeProb   – probability [0,1] of any edge existing
 * @param {number} canvasW    – canvas width  (for position spread)
 * @param {number} canvasH    – canvas height (for position spread)
 * @returns {{ nodes: Array, edges: Array }}
 */
export function generateRandomGraph(nodeCount, edgeProb, canvasW, canvasH) {
  const margin = 70;
  const nodes = [];

  for (let i = 0; i < nodeCount; i++) {
    nodes.push({
      id: `n_${Date.now()}_${i}`,
      label: String(i + 1),
      x: margin + Math.random() * (canvasW - margin * 2),
      y: margin + Math.random() * (canvasH - margin * 2),
    });
  }

  const edges = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (Math.random() < edgeProb) {
        edges.push([nodes[i].id, nodes[j].id]);
      }
    }
  }

  return { nodes, edges };
}

// ─── EDGE HELPERS ─────────────────────────────────────────────────────────────

/**
 * Returns true if an edge between `a` and `b` already exists in `edges`.
 */
export function edgeExists(edges, a, b) {
  return edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

// ─── NODE HELPERS ─────────────────────────────────────────────────────────────

/** Radius used for hit-testing and rendering nodes. */
export const NODE_RADIUS = 22;

/**
 * Returns the node whose center is within NODE_RADIUS of (x, y), or null.
 */
export function getNodeAtPoint(nodes, x, y) {
  return nodes.find((n) => Math.hypot(n.x - x, n.y - y) < NODE_RADIUS) || null;
}

/**
 * Converts a mouse/touch event to SVG-local coordinates.
 */
export function eventToSvgPoint(e, svgEl) {
  const rect = svgEl.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: clientX - rect.left, y: clientY - rect.top };
}
