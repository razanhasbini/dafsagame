// src/dafsa/loadDafsa.js
// Simple loader that fetches /api/graph and prepares startId, outgoing, alphabet

export async function loadDafsa() {
    const res = await fetch("http://127.0.0.1:5000/api/graph");
    const g = await res.json();
  
    if (!g.nodes || !Array.isArray(g.nodes)) {
      throw new Error("Malformed graph: missing nodes");
    }
    if (!g.edges || !Array.isArray(g.edges)) {
      throw new Error("Malformed graph: missing edges");
    }
  
    let startId = null;
    const outgoing = {};
    const letters = new Set();
  
    g.nodes.forEach((n) => {
      if (n.start) startId = n.id;
    });
  
    g.edges.forEach((e) => {
      if (!outgoing[e.source]) outgoing[e.source] = [];
      outgoing[e.source].push({ label: e.label, target: e.target });
      letters.add(e.label);
    });
  
    if (startId == null) {
      throw new Error("No start state found in DAFSA");
    }
  
    return {
      graph: g,
      startId,
      outgoing,
      alphabet: Array.from(letters),
    };
  }
  