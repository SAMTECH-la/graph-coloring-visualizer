/**
 * LogPanel.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Scrollable execution log showing every step the backtracking algorithm takes.
 * Each entry is colour-coded by type:
 *   info      – grey  (start/end messages)
 *   solve     – blue  (entering a vertex)
 *   assign    – green (successful assignment)
 *   conflict  – red   (isSafe returned false)
 *   backtrack – orange (reverting a decision)
 */

import React, { useEffect, useRef } from 'react';

function LogPanel({ entries }) {
  const containerRef = useRef(null);

  // Auto-scroll to the latest entry
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [entries]);

  return (
    <div className="log-panel" ref={containerRef}>
      {entries.length === 0 ? (
        <span className="log-placeholder">Execution log will appear here…</span>
      ) : (
        entries.map((entry, i) => (
          <div key={i} className={`log-entry log-entry--${entry.type}`}>
            {entry.msg}
          </div>
        ))
      )}
    </div>
  );
}

export default LogPanel;
