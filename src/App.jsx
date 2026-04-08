/**
 * App.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Root component. Owns all application state and orchestrates the
 * backtracking visualization.
 *
 * State managed here:
 *   nodes          – array of { id, label, x, y }
 *   edges          – array of [nodeIdA, nodeIdB]
 *   numColors      – m (number of colors)
 *   speed          – animation delay in ms
 *   mode           – 'drag' | 'edge'
 *   coloring       – { [nodeId]: colorIndex }
 *   activeNode     – id of node currently being processed
 *   conflictNodes  – ids of nodes causing a conflict
 *   log            – array of { type, msg } step records
 *   running        – boolean
 *   result         – null | 'found' | 'none'
 *   steps          – total step count
 */

import { useCallback, useRef, useState } from 'react';
import { buildAdjMatrix, graphColoringSteps } from './algorithms/graphColoring';
import ControlPanel from './components/ControlPanel';
import GraphCanvas from './components/GraphCanvas';
import LogPanel from './components/LogPanel';
import TopBar from './components/TopBar';
import './styles/App.css';
import { edgeExists, generateRandomGraph } from './utils/graphUtils';

const MAX_LOG = 120; // keep the last N log entries to avoid DOM bloat

function App() {
  // ── graph data ──────────────────────────────────────────────────────────────
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  // ── algorithm params ────────────────────────────────────────────────────────
  const [numColors, setNumColors] = useState(3);
  const [speed, setSpeed] = useState(400);

  // ── interaction mode ────────────────────────────────────────────────────────
  const [mode, setMode] = useState('drag'); // 'drag' | 'edge'

  // ── visualization state ─────────────────────────────────────────────────────
  const [coloring, setColoring] = useState({});       // nodeId → colorIndex
  const [activeNode, setActiveNode] = useState(null); // nodeId
  const [conflictNodes, setConflictNodes] = useState([]);
  const [log, setLog] = useState([]);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);         // null | 'found' | 'none'
  const [steps, setSteps] = useState(0);

  // ── refs ────────────────────────────────────────────────────────────────────
  const canvasRef = useRef(null);
  const nodeCounter = useRef(1);
  const stopRef = useRef(false); // signals the async loop to halt

  // ── node counter label ──────────────────────────────────────────────────────

  // ── handlers ────────────────────────────────────────────────────────────────

  /** Add a node at a random position inside the canvas. */
  const handleAddNode = useCallback(() => {
    const el = canvasRef.current;
    const { width = 600, height = 400 } = el ? el.getBoundingClientRect() : {};
    const margin = 70;
    setNodes((prev) => [
      ...prev,
      {
        id: `n_${Date.now()}`,
        label: String(nodeCounter.current++),
        x: margin + Math.random() * (width  - margin * 2),
        y: margin + Math.random() * (height - margin * 2),
      },
    ]);
  }, []);

  /** Add edge between two node ids (no duplicates, no self-loops). */
  const handleAddEdge = useCallback((a, b) => {
    setEdges((prev) => {
      if (edgeExists(prev, a, b)) return prev;
      return [...prev, [a, b]];
    });
  }, []);

  /** Move a node to new coordinates (drag). */
  const handleMoveNode = useCallback((id, x, y) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x, y } : n)));
  }, []);

  /** Generate a random graph and reset everything. */
  const handleRandomGraph = useCallback(() => {
    stopRef.current = true;
    const el = canvasRef.current;
    const { width = 600, height = 400 } = el ? el.getBoundingClientRect() : {};
    const { nodes: newNodes, edges: newEdges } = generateRandomGraph(7, 0.38, width, height);
    nodeCounter.current = newNodes.length + 1;
    setNodes(newNodes);
    setEdges(newEdges);
    setColoring({});
    setActiveNode(null);
    setConflictNodes([]);
    setLog([]);
    setResult(null);
    setSteps(0);
    setRunning(false);
  }, []);

  /** Reset only the coloring / visualization state (keep graph). */
  const handleReset = useCallback(() => {
    stopRef.current = true;
    setRunning(false);
    setColoring({});
    setActiveNode(null);
    setConflictNodes([]);
    setLog([]);
    setResult(null);
    setSteps(0);
  }, []);

  /** Clear graph entirely. */
  const handleFullReset = useCallback(() => {
    handleReset();
    setTimeout(() => {
      setNodes([]);
      setEdges([]);
      nodeCounter.current = 1;
    }, 60);
  }, [handleReset]);

  // ── visualization loop ──────────────────────────────────────────────────────

  const handleStart = useCallback(async () => {
    if (nodes.length === 0) return;

    // Fresh start
    stopRef.current = false;
    setRunning(true);
    setResult(null);
    setLog([]);
    setColoring({});
    setActiveNode(null);
    setConflictNodes([]);
    setSteps(0);

    // Snapshot nodes/edges so closure is stable
    const frozenNodes = [...nodes];
    const frozenEdges = [...edges];
    const adj = buildAdjMatrix(frozenNodes, frozenEdges);

    const gen = graphColoringSteps(frozenNodes, frozenEdges, numColors);

    for (const step of gen) {
      if (stopRef.current) break;

      // Map index-based colors array → { nodeId: colorIndex } dict
      if (step.colors) {
        const map = {};
        step.colors.forEach((c, i) => {
          if (frozenNodes[i]) map[frozenNodes[i].id] = c;
        });
        setColoring(map);
      }

      // Active node
      if (step.active) setActiveNode(step.active);
      else setActiveNode(null);

      // Conflict nodes (neighbours that caused the clash)
      if (step.type === 'conflict' && step.active != null) {
        const vIdx = frozenNodes.findIndex((n) => n.id === step.active);
        const cf = [];
        frozenNodes.forEach((n, i) => {
          if (adj[vIdx] && adj[vIdx][i] && step.colors[i] === step.conflictColor) {
            cf.push(n.id);
          }
        });
        setConflictNodes(cf);
      } else {
        setConflictNodes([]);
      }

      // Steps counter
      if (step.steps != null) setSteps(step.steps);

      // Append log entry (capped at MAX_LOG)
      setLog((prev) => {
        const next = [...prev, { type: step.type, msg: step.msg }];
        return next.length > MAX_LOG ? next.slice(-MAX_LOG) : next;
      });

      // Resolved?
      if (step.done === true) { setResult('found'); setActiveNode(null); break; }
      if (step.noSolution)    { setResult('none');  setActiveNode(null); break; }

      // Paced delay
      await new Promise((r) => setTimeout(r, speed));
    }

    setRunning(false);
    if (stopRef.current) {
      setLog((prev) => [...prev, { type: 'info', msg: '— Stopped by user —' }]);
    }
  }, [nodes, edges, numColors, speed]);

  const handleStop = useCallback(() => {
    stopRef.current = true;
  }, []);

  // ── render ──────────────────────────────────────────────────────────────────

  return (
    <div className="app">
      {/* Sidebar */}
      <ControlPanel
        mode={mode} setMode={setMode}
        numColors={numColors} setNumColors={setNumColors}
        speed={speed} setSpeed={setSpeed}
        running={running}
        nodeCount={nodes.length}
        edgeCount={edges.length}
        steps={steps}
        result={result}
        onAddNode={handleAddNode}
        onRandomGraph={handleRandomGraph}
        onStart={handleStart}
        onStop={handleStop}
        onReset={handleReset}
        onFullReset={handleFullReset}
      />

      {/* Main content area */}
      <div className="main-area">
        <TopBar
          mode={mode}
          running={running}
          result={result}
          steps={steps}
          numColors={numColors}
        />

        {/* Canvas */}
        <div className="canvas-wrap" ref={canvasRef}>
          <div className="watermark">Created by Sam k</div>
          <GraphCanvas
            nodes={nodes}
            edges={edges}
            coloring={coloring}
            activeNode={activeNode}
            conflictNodes={conflictNodes}
            mode={mode}
            onAddEdge={handleAddEdge}
            onMoveNode={handleMoveNode}
          />

          {/* Empty state */}
          {nodes.length === 0 && (
            <div className="empty-state">
              <div className="empty-state__icon">⬡</div>
              <div className="empty-state__title">No graph yet</div>
              <div className="empty-state__sub">
                Click <strong>+ Add Node</strong> or <strong>⚡ Random Graph</strong> to begin
              </div>
            </div>
          )}
        </div>

        {/* Execution log */}
        <LogPanel entries={log} />

        <footer className="app-footer">
          Created by Sam k
        </footer>
      </div>
    </div>
  );
}

export default App;
