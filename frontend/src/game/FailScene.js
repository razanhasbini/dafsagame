// src/game/FailScene.js
import Phaser from "phaser";

export default class FailScene extends Phaser.Scene {
  constructor() {
    super("Fail");
  }

  init(data) {
    this.word = data.word;
    this.progress = data.progress || "";
    this.score = data.score ?? 0;
    this.reason = data.reason || "Wrong letter";
    this.wordIndex = data.wordIndex ?? 0;
  }

  create() {
    this.cameras.main.setBackgroundColor("#111827");

    this.add
      .text(this.scale.width / 2, this.scale.height / 2 - 80, "Oops!", {
        fontFamily: "monospace",
        fontSize: "32px",
        color: "#fecaca",
      })
      .setOrigin(0.5);

    this.add
      .text(this.scale.width / 2, this.scale.height / 2 - 30, this.reason, {
        fontFamily: "monospace",
        fontSize: "20px",
        color: "#fecaca",
      })
      .setOrigin(0.5);

    this.add
      .text(
        this.scale.width / 2,
        this.scale.height / 2 + 10,
        `Target: ${this.word}`,
        {
          fontFamily: "monospace",
          fontSize: "18px",
          color: "#fca5a5",
        }
      )
      .setOrigin(0.5);

    this.add
      .text(
        this.scale.width / 2,
        this.scale.height / 2 + 40,
        `You had: ${this.progress || "—"}`,
        {
          fontFamily: "monospace",
          fontSize: "18px",
          color: "#fca5a5",
        }
      )
      .setOrigin(0.5);

    this.add
      .text(
        this.scale.width / 2,
        this.scale.height / 2 + 80,
        "Press Space to restart word",
        {
          fontFamily: "monospace",
          fontSize: "16px",
          color: "#f87171",
        }
      )
      .setOrigin(0.5);

    this.input.keyboard.once("keydown-SPACE", () => {
      // restart the same target word, score resets
      this.scene.start("Game", {
        wordIndex: this.wordIndex,
        score: 0,
      });
    });
  }
}
