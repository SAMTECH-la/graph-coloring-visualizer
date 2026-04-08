/**
 * ControlPanel.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Left sidebar containing all controls:
 *  - Add Node / Edge mode toggle
 *  - Random graph generator
 *  - Number of colors (m) input
 *  - Speed slider
 *  - Start / Stop / Reset buttons
 *  - Stats display
 *  - Color legend
 */

import React from 'react';
import { COLOR_PALETTE } from '../utils/graphUtils';

function ControlPanel({
  mode, setMode,
  numColors, setNumColors,
  speed, setSpeed,
  running,
  nodeCount, edgeCount, steps,
  result,
  onAddNode, onRandomGraph,
  onStart, onStop, onReset, onFullReset,
}) {
  return (
    <aside className="sidebar">
      {/* ── Header ── */}
      <div className="sidebar-header">
        <span className="sidebar-title">Graph Coloring</span>
        <span className="sidebar-sub">Backtracking · m-Coloring Problem</span>
      </div>

      {/* ── Graph building ── */}
      <Section title="Build Graph">
        <button className="btn" onClick={onAddNode} disabled={running}>
          + Add Node
        </button>

        <button
          className={`btn ${mode === 'edge' ? 'btn--active' : ''}`}
          onClick={() => setMode((m) => (m === 'edge' ? 'drag' : 'edge'))}
          disabled={running}
        >
          {mode === 'edge' ? '✓ Edge Mode ON' : 'Add Edge Mode'}
        </button>

        {mode === 'edge' && (
          <p className="hint">Click a node, then click another to connect them.</p>
        )}

        <button className="btn" onClick={onRandomGraph} disabled={running}>
          ⚡ Random Graph
        </button>
      </Section>

      {/* ── Algorithm params ── */}
      <Section title="Colors (m)">
        <div className="row">
          <input
            type="number"
            min={1} max={10}
            value={numColors}
            onChange={(e) => setNumColors(Math.max(1, Math.min(10, Number(e.target.value))))}
            className="input input--sm"
            disabled={running}
          />
          <span className="label-muted">colors</span>
        </div>
      </Section>

      <Section title="Animation Speed">
        <input
          type="range"
          min={50} max={1500}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="slider"
          disabled={running}
        />
        <div className="label-muted" style={{ textAlign: 'right' }}>{speed} ms / step</div>
      </Section>

      {/* ── Mode toggle ── */}
      <Section title="Interaction Mode">
        <div className="row" style={{ gap: 6 }}>
          <button
            className={`btn btn--half ${mode === 'drag' ? 'btn--active' : ''}`}
            onClick={() => setMode('drag')}
            disabled={running}
          >Drag</button>
          <button
            className={`btn btn--half ${mode === 'edge' ? 'btn--active' : ''}`}
            onClick={() => setMode('edge')}
            disabled={running}
          >Edge</button>
        </div>
      </Section>

      {/* ── Actions ── */}
      <Section title="Actions">
        <button className="btn btn--success" onClick={onStart} disabled={running || nodeCount === 0}>
          ▶ Start Visualization
        </button>
        <button className="btn btn--danger" onClick={onStop} disabled={!running}>
          ■ Stop
        </button>
        <button className="btn" onClick={onReset} disabled={running}>
          ↺ Reset Colors
        </button>
        <button className="btn btn--muted" onClick={onFullReset} disabled={running}>
          ✕ Clear Graph
        </button>
      </Section>

      {/* ── Result banner ── */}
      {result && (
        <div className={`result-banner result-banner--${result}`}>
          {result === 'found' ? '✓ Solution Found!' : '✗ No Solution Exists'}
        </div>
      )}

      {/* ── Stats ── */}
      <Section title="Statistics">
        <div className="stats-grid">
          <Stat label="Nodes" value={nodeCount} />
          <Stat label="Edges" value={edgeCount} />
          <Stat label="Colors" value={numColors} />
          <Stat label="Steps" value={steps} />
        </div>
      </Section>

      {/* ── Legend ── */}
      <Section title="Legend">
        <LegendRow color="#2d3154" border="1px solid #5563a8" label="Uncolored" />
        <LegendRow color="#1a1a2e" border="2.5px solid #fbbf24" label="Active node" />
        <LegendRow color="rgba(239,68,68,.25)" border="2px solid #ef4444" label="Conflict" />
        {Array.from({ length: numColors }, (_, i) => (
          <LegendRow key={i} color={COLOR_PALETTE[i % COLOR_PALETTE.length]} label={`Color ${i + 1}`} />
        ))}
      </Section>
    </aside>
  );
}

// ── small sub-components ──────────────────────────────────────────────────────

function Section({ title, children }) {
  return (
    <div className="section">
      <div className="section-title">{title}</div>
      <div className="section-body">{children}</div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat-box">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function LegendRow({ color, border, label }) {
  return (
    <div className="legend-row">
      <span className="legend-dot" style={{ background: color, border: border || 'none' }} />
      <span>{label}</span>
    </div>
  );
}

export default ControlPanel;
