import { useEffect, useState } from "react";

export default function DafsaInspector() {
  const [word, setWord] = useState("");
  const [searchWord, setSearchWord] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [stats, setStats] = useState(null);
  const [graph, setGraph] = useState(null);
  const [message, setMessage] = useState("");

  async function fetchStats() {
    const res = await fetch("/api/stats");
    setStats(await res.json());
  }

  async function fetchGraph() {
    const res = await fetch("/api/graph");
    setGraph(await res.json());
  }

  async function addWord() {
    const res = await fetch("/api/add_words", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({words: [word]})
    });
    const data = await res.json();
    setMessage(data.message);
    fetchStats();
    fetchGraph();
  }

  async function minimize() {
    const res = await fetch("/api/minimize", {method: "POST"});
    const data = await res.json();
    setMessage(`Minimized: ${data.before.states} → ${data.after.states}`);
    fetchStats();
    fetchGraph();
  }

  async function doSearch() {
    const res = await fetch(`/api/search?word=${searchWord}`);
    const data = await res.json();
    setSearchResult(data.found);
  }

  useEffect(() => {
    fetchStats();
    fetchGraph();
  }, []);

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2>DAFSA Dashboard</h2>

      <p>{message}</p>

      <h3>Add Word</h3>
      <input 
        value={word}
        onChange={e => setWord(e.target.value)}
        placeholder="enter a word"
      />
      <button onClick={addWord}>Add</button>

      <h3>Minimize</h3>
      <button onClick={minimize}>Minimize DAFSA</button>

      <h3>Search Word</h3>
      <input 
        value={searchWord}
        onChange={e => setSearchWord(e.target.value)}
        placeholder="word to search"
      />
      <button onClick={doSearch}>Search</button>
      {searchResult !== null && (
        <p>Result: {searchResult ? "FOUND" : "NOT FOUND"}</p>
      )}

      <h3>Stats</h3>
      {stats && (
        <pre>{JSON.stringify(stats, null, 2)}</pre>
      )}

      <h3>Graph JSON</h3>
      {graph && (
        <pre style={{maxHeight:"300px", overflow:"auto"}}>
          {JSON.stringify(graph, null, 2)}
        </pre>
      )}
    </div>
  );
}
