/**
 * graphColoring.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Implements the m-Coloring Problem using Backtracking.
 *
 * The algorithm assigns colors (0..m-1) to each vertex such that no two
 * adjacent vertices share the same color.
 *
 * This file exports a generator function `graphColoringSteps` that yields
 * one step object per iteration so the UI can animate each decision.
 *
 * Step object shape:
 *   { type, msg, colors, active?, conflictColor?, backtrackColor?, done?, noSolution?, steps }
 *
 * Types:
 *   'info'      – informational (start / end)
 *   'solve'     – entering a new vertex
 *   'assign'    – successfully assigning a color
 *   'conflict'  – isSafe() returned false
 *   'backtrack' – reverting a color assignment
 */

// ─── ADJACENCY MATRIX ────────────────────────────────────────────────────────

/**
 * Builds a boolean adjacency matrix from nodes + edges arrays.
 * @param {Array<{id:string}>} nodes
 * @param {Array<[string,string]>} edges
 * @returns {boolean[][]}
 */
export function buildAdjMatrix(nodes, edges) {
  const n = nodes.length;
  // n×n matrix, all false
  const mat = Array.from({ length: n }, () => Array(n).fill(false));

  edges.forEach(([a, b]) => {
    const ai = nodes.findIndex((x) => x.id === a);
    const bi = nodes.findIndex((x) => x.id === b);
    if (ai >= 0 && bi >= 0) {
      mat[ai][bi] = true;
      mat[bi][ai] = true;
    }
  });

  return mat;
}

// ─── BACKTRACKING GENERATOR ───────────────────────────────────────────────────

/**
 * Generator that yields every decision step of the m-coloring backtracking.
 *
 * Usage:
 *   for (const step of graphColoringSteps(nodes, edges, m)) { ... }
 *
 * @param {Array<{id:string, label:string}>} nodes
 * @param {Array<[string,string]>} edges
 * @param {number} m  – number of colors
 */
export function* graphColoringSteps(nodes, edges, m) {
  if (nodes.length === 0) {
    yield { type: 'info', msg: 'No nodes to color.', colors: [], steps: 0 };
    return;
  }

  const n = nodes.length;
  const adj = buildAdjMatrix(nodes, edges);

  // colors[i] = color index assigned to node i, -1 = unassigned
  const colors = Array(n).fill(-1);
  let stepCount = 0;

  // ── isSafe ──────────────────────────────────────────────────────────────────
  /**
   * Returns true if assigning color `c` to vertex `v` is safe,
   * i.e. no adjacent vertex already has color `c`.
   */
  function isSafe(v, c) {
    for (let u = 0; u < n; u++) {
      if (adj[v][u] && colors[u] === c) return false;
    }
    return true;
  }

  // ── recursive solve ──────────────────────────────────────────────────────────
  /**
   * Recursive generator. Tries to color vertex `v` and all subsequent vertices.
   * Yields a step for every decision: try, assign, conflict, backtrack.
   * Returns true if a valid coloring was found.
   */
  function* solve(v) {
    stepCount++;

    // Base case: all vertices colored successfully
    if (v === n) {
      yield {
        type: 'solve',
        msg: `✓ All ${n} nodes colored successfully!`,
        colors: [...colors],
        done: true,
        steps: stepCount,
      };
      return true;
    }

    // Announce which vertex we are processing
    yield {
      type: 'solve',
      msg: `Processing node ${nodes[v].label} (index ${v})`,
      active: nodes[v].id,
      colors: [...colors],
      steps: stepCount,
    };

    // Try each color 0 … m-1
    for (let c = 0; c < m; c++) {
      stepCount++;

      yield {
        type: 'assign',
        msg: `  Node ${nodes[v].label}: trying color ${c + 1}`,
        active: nodes[v].id,
        tryColor: c,
        colors: [...colors],
        steps: stepCount,
      };

      if (isSafe(v, c)) {
        // Safe – assign color and recurse
        colors[v] = c;

        yield {
          type: 'assign',
          msg: `  ✓ Node ${nodes[v].label} assigned color ${c + 1}`,
          active: nodes[v].id,
          colors: [...colors],
          steps: stepCount,
        };

        // Recurse into next vertex
        const subGen = solve(v + 1);
        for (const step of subGen) {
          yield step;
          if (step.done) return true;
        }

        // If we reach here the sub-tree failed – backtrack
        colors[v] = -1;

        yield {
          type: 'backtrack',
          msg: `  ↩ Backtrack: node ${nodes[v].label} color ${c + 1} leads to dead end`,
          active: nodes[v].id,
          backtrackColor: c,
          colors: [...colors],
          steps: stepCount,
        };
      } else {
        // Conflict – find which neighbors caused it
        const conflictLabels = [];
        for (let u = 0; u < n; u++) {
          if (adj[v][u] && colors[u] === c) conflictLabels.push(nodes[u].label);
        }

        yield {
          type: 'conflict',
          msg: `  ✗ Conflict: node ${nodes[v].label} color ${c + 1} clashes with [${conflictLabels.join(', ')}]`,
          active: nodes[v].id,
          conflictColor: c,
          colors: [...colors],
          steps: stepCount,
        };
      }
    }

    // Exhausted all colors for this vertex
    return false;
  }

  // ── kick off ─────────────────────────────────────────────────────────────────
  yield {
    type: 'info',
    msg: `Starting backtracking: ${n} nodes, m=${m} colors`,
    colors: Array(n).fill(-1),
    steps: 0,
  };

  let solutionFound = false;
  const gen = solve(0);

  for (const step of gen) {
    yield step;
    if (step.done) { solutionFound = true; break; }
  }

  if (!solutionFound) {
    yield {
      type: 'info',
      msg: `✗ No valid ${m}-coloring exists for this graph.`,
      colors: [...colors],
      done: false,
      noSolution: true,
      steps: stepCount,
    };
  }
}
