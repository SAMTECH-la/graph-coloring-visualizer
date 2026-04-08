/**
 * GraphCanvas.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * SVG-based interactive graph canvas.
 *
 * Responsibilities:
 *  - Render nodes (circles) and edges (lines)
 *  - Highlight: active node (yellow ring), conflict (red glow)
 *  - Support drag-to-move nodes and click-to-connect edge mode
 *  - Show a ghost edge line while the user is drawing an edge
 */

import React, { useRef, useState } from 'react';
import { getColor, NODE_RADIUS, getNodeAtPoint, eventToSvgPoint } from '../utils/graphUtils';

function GraphCanvas({ nodes, edges, coloring, activeNode, conflictNodes, mode, onAddEdge, onMoveNode }) {
  const svgRef = useRef(null);

  // Tracks node being dragged (drag mode)
  const dragging = useRef(null);
  // Tracks source node when drawing an edge (edge mode)
  const edgeSource = useRef(null);
  // Ghost edge coordinates while drawing
  const [ghostEdge, setGhostEdge] = useState(null);

  // ── pointer helpers ──────────────────────────────────────────────────────────

  function getSvgPoint(e) {
    return eventToSvgPoint(e, svgRef.current);
  }

  function getNode(e) {
    const pt = getSvgPoint(e);
    return getNodeAtPoint(nodes, pt.x, pt.y);
  }

  // ── mouse / touch handlers ───────────────────────────────────────────────────

  function handleDown(e) {
    if (e.button === 2) return; // ignore right-click
    const pt = getSvgPoint(e);
    const hit = getNodeAtPoint(nodes, pt.x, pt.y);

    if (mode === 'edge') {
      if (hit) {
        edgeSource.current = hit;
        setGhostEdge({ x1: hit.x, y1: hit.y, x2: pt.x, y2: pt.y });
      }
    } else if (mode === 'drag' && hit) {
      dragging.current = hit;
    }
  }

  function handleMove(e) {
    const pt = getSvgPoint(e);

    if (mode === 'edge' && edgeSource.current) {
      setGhostEdge((g) => ({ ...g, x2: pt.x, y2: pt.y }));
    } else if (mode === 'drag' && dragging.current) {
      onMoveNode(dragging.current.id, pt.x, pt.y);
    }
  }

  function handleUp(e) {
    if (mode === 'edge' && edgeSource.current) {
      const pt = getSvgPoint(e);
      const target = getNodeAtPoint(nodes, pt.x, pt.y);
      if (target && target.id !== edgeSource.current.id) {
        onAddEdge(edgeSource.current.id, target.id);
      }
      edgeSource.current = null;
      setGhostEdge(null);
    }
    dragging.current = null;
  }

  // ── render ───────────────────────────────────────────────────────────────────

  const cursorStyle =
    mode === 'edge' ? 'crosshair' : mode === 'drag' ? 'grab' : 'default';

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      style={{ cursor: cursorStyle, display: 'block' }}
      onMouseDown={handleDown}
      onMouseMove={handleMove}
      onMouseUp={handleUp}
      onTouchStart={(e) => { e.preventDefault(); handleDown(e); }}
      onTouchMove={(e) => { e.preventDefault(); handleMove(e); }}
      onTouchEnd={(e) => { e.preventDefault(); handleUp(e); }}
    >
      {/* ── Edges ── */}
      {edges.map(([a, b], idx) => {
        const na = nodes.find((n) => n.id === a);
        const nb = nodes.find((n) => n.id === b);
        if (!na || !nb) return null;
        return (
          <line
            key={idx}
            x1={na.x} y1={na.y}
            x2={nb.x} y2={nb.y}
            stroke="#3d4470"
            strokeWidth="2"
          />
        );
      })}

      {/* ── Ghost edge while drawing ── */}
      {ghostEdge && (
        <line
          x1={ghostEdge.x1} y1={ghostEdge.y1}
          x2={ghostEdge.x2} y2={ghostEdge.y2}
          stroke="#fb923c"
          strokeWidth="1.5"
          strokeDasharray="6,4"
          pointerEvents="none"
        />
      )}

      {/* ── Nodes ── */}
      {nodes.map((node) => {
        const colorIdx = coloring[node.id];
        const fill = getColor(colorIdx);
        const isActive = activeNode === node.id;
        const isConflict = conflictNodes && conflictNodes.includes(node.id);

        return (
          <g key={node.id}>
            {/* Active node ring – animates via CSS */}
            {isActive && (
              <circle
                cx={node.x} cy={node.y}
                r={NODE_RADIUS + 8}
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2.5"
                opacity={0.9}
                className="active-ring"
              />
            )}

            {/* Conflict glow */}
            {isConflict && (
              <circle
                cx={node.x} cy={node.y}
                r={NODE_RADIUS + 5}
                fill="rgba(239,68,68,0.25)"
                stroke="#ef4444"
                strokeWidth="2"
              />
            )}

            {/* Main circle */}
            <circle
              cx={node.x} cy={node.y}
              r={NODE_RADIUS}
              fill={fill}
              stroke={isActive ? '#fbbf24' : isConflict ? '#ef4444' : '#5563a8'}
              strokeWidth={isActive || isConflict ? 2.5 : 1.5}
              style={{ transition: 'fill 0.3s ease, stroke 0.2s ease' }}
            />

            {/* Label */}
            <text
              x={node.x} y={node.y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#ffffff"
              fontSize={13}
              fontWeight={600}
              pointerEvents="none"
              style={{ userSelect: 'none' }}
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default GraphCanvas;
