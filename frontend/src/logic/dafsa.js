import axios from "axios";

export async function loadDAFSA() {
    const graph = await axios.get("/api/graph").then(r => r.data);

    const outgoing = {};
    const alphabet = new Set();
    let startId = null;

    graph.nodes.forEach(n => {
        if (n.start) startId = n.id;
    });

    graph.edges.forEach(e => {
        if (!outgoing[e.source]) outgoing[e.source] = [];
        outgoing[e.source].push({ letter: e.label, target: e.target });
        alphabet.add(e.label);
    });

    return {
        startId,
        outgoing,
        alphabet: [...alphabet]
    };
}
