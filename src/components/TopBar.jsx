/**
 * TopBar.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Thin header bar above the canvas showing current status.
 */

import React from 'react';

function TopBar({ mode, running, result, steps, numColors }) {
  return (
    <header className="top-bar">
      <span className="top-bar__title">Graph Canvas</span>

      {mode === 'edge' && !running && (
        <span className="top-bar__badge top-bar__badge--edge">
          Edge Mode – click a node, then another to connect
        </span>
      )}

      {running && (
        <span className="top-bar__badge top-bar__badge--running">
          ⬤ Running…
        </span>
      )}

      {!running && result === 'found' && (
        <span className="top-bar__badge top-bar__badge--found">
          ✓ Solution found in {steps} steps
        </span>
      )}

      {!running && result === 'none' && (
        <span className="top-bar__badge top-bar__badge--none">
          ✗ No {numColors}-coloring possible ({steps} steps)
        </span>
      )}
    </header>
  );
}

export default TopBar;
