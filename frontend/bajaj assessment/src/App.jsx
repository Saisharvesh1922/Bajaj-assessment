import React, { useState } from 'react';

// Simple component for nesting
const Node = ({ name, children }) => (
  <div style={{ marginLeft: "20px", borderLeft: "1px solid #ccc", paddingLeft: "10px" }}>
    <div>└ {name}</div>
    {Object.entries(children).map(([childName, subChildren]) => (
      <Node key={childName} name={childName} children={subChildren} />
    ))}
  </div>
);

function App() {
  const [input, setInput] = useState('{"data": ["A->B", "A->C", "B->D"]}');
  const [res, setRes] = useState(null);

  const handleSubmit = async () => {
    try {
      const response = await fetch('https://bajaj-assessment-wci1.onrender.com/bfhl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: input
      });
      const data = await response.json();
      setRes(data);
    } catch (err) {
      alert("Error: Check if backend is live and CORS is enabled.");
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", fontFamily: "monospace" }}>
      <h1>Bajaj Finserv Assessment</h1>
      <p>RA2311003020632 | B Sai Sharvesh</p>

      <textarea
        style={{ width: "100%", height: "100px", marginBottom: "10px" }}
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <button onClick={handleSubmit} style={{ padding: "10px 20px", cursor: "pointer" }}>
        PROCESS GRAPH
      </button>

      {res && (
        <div style={{ marginTop: "20px", border: "1px solid #000", padding: "15px" }}>
          <h3>Summary</h3>
          <p>Trees: {res.summary.total_trees} | Cycles: {res.summary.total_cycles}</p>
          <p>Largest Tree Root: {res.summary.largest_tree_root || "N/A"}</p>
          <hr />
          <h3>Hierarchies</h3>
          {res.hierarchies.map((h, i) => (
            <div key={i} style={{ marginBottom: "20px" }}>
              <strong>Root: {h.root}</strong> {h.has_cycle ? <span style={{ color: "red" }}>(Cycle)</span> : `(Depth: ${h.depth})`}
              {!h.has_cycle && Object.entries(h.tree).map(([name, kids]) => (
                <Node key={name} name={name} children={kids} />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
