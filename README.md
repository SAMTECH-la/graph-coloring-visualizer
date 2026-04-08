# Graph Coloring Visualizer

An interactive React application that demonstrates the **m-Coloring Problem** solved via **Backtracking**.

## Quick Start

```bash
npm install
npm start
```

Opens at `http://localhost:3000`.

---

## Project Structure

```
src/
├── algorithms/
│   └── graphColoring.js      # Core backtracking algorithm (generator)
├── components/
│   ├── GraphCanvas.jsx       # SVG interactive graph canvas
│   ├── ControlPanel.jsx      # Sidebar with all controls
│   ├── LogPanel.jsx          # Scrollable execution log
│   └── TopBar.jsx            # Status bar above canvas
├── utils/
│   └── graphUtils.js         # Color palette, random graph, helpers
├── styles/
│   └── App.css               # All CSS
├── App.jsx                   # Root component & state management
└── index.js                  # React entry point
```

---

## Features

### Algorithm
- **Backtracking** with `isSafe(vertex, color)` check
- Generator-based step-by-step execution (yields one decision at a time)
- Detects both "Solution Found" and "No Solution" outcomes

### Visualization
- **Yellow ring** – node currently being processed
- **Red glow** – conflict detected (adjacent same-color node)
- **Color fill** – successful color assignments (animated transition)
- Execution log colour-coded by step type (assign / conflict / backtrack)

### Controls
- **Add Node** – places a node on the canvas
- **Edge Mode** – click two nodes to connect them
- **Drag Mode** – drag nodes to rearrange layout
- **Random Graph** – generates a 7-node random graph
- **m (colors)** – set number of colors (1–10)
- **Speed slider** – 50 ms (fast) to 1500 ms (slow-motion)
- **Start / Stop / Reset / Clear** buttons

---

## Algorithm Explanation

The m-coloring backtracking works as follows:

1. Process vertices in order 0 … n-1
2. For the current vertex `v`, try each color `c` in `0..m-1`
3. **isSafe(v, c)**: scan all neighbours of `v`; if any already has color `c`, the assignment is unsafe
4. If safe: assign `c` to `v` and recurse to `v+1`
5. If the recursion fails: **backtrack** – unassign `v` and try the next color
6. If all colors are exhausted for `v`: return false (trigger backtrack in parent)
7. If `v === n` (past last vertex): a valid coloring exists – done!
