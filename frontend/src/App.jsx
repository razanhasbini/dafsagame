import "./App.css";
import { createPhaserGame } from "./game/phaserConfig";
import { useEffect } from "react";
import DafsaInspector from "./Components/DafsaInspector";

function App() {
  useEffect(() => {
    const game = createPhaserGame("phaser-container");
    return () => game.destroy(true);
  }, []);

  return (
    <>
      <div className="title-bar">DAFSA RUNNER</div>

      {/* GAME FIRST */}
      <div id="phaser-container"></div>

      {/* THEN INSPECTOR */}
      <div style={{
        padding: "20px",
        background: "#111",
        color: "white",
        maxHeight: "400px",
        overflowY: "auto",
        marginTop: "20px"
      }}>
        <DafsaInspector />
      </div>
    </>
  );
}

export default App;
