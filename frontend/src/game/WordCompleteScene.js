// src/game/WordCompleteScene.js
import Phaser from "phaser";

export default class WordCompleteScene extends Phaser.Scene {
  constructor() {
    super("WordComplete");
  }

  init(data) {
    this.word = data.word;
    this.score = data.score;
    this.nextWordIndex = data.nextWordIndex ?? 0;
  }

  create() {
    this.cameras.main.setBackgroundColor("#022c22");

    this.add
      .text(this.scale.width / 2, this.scale.height / 2 - 60, "Nice!", {
        fontFamily: "monospace",
        fontSize: "32px",
        color: "#bbf7d0",
      })
      .setOrigin(0.5);

    this.add
      .text(
        this.scale.width / 2,
        this.scale.height / 2,
        `You spelled "${this.word}"`,
        {
          fontFamily: "monospace",
          fontSize: "24px",
          color: "#dcfce7",
        }
      )
      .setOrigin(0.5);

    this.add
      .text(
        this.scale.width / 2,
        this.scale.height / 2 + 40,
        `Score: ${this.score}`,
        {
          fontFamily: "monospace",
          fontSize: "20px",
          color: "#a7f3d0",
        }
      )
      .setOrigin(0.5);

    this.add
      .text(
        this.scale.width / 2,
        this.scale.height / 2 + 90,
        "Press Space to continue",
        {
          fontFamily: "monospace",
          fontSize: "16px",
          color: "#6ee7b7",
        }
      )
      .setOrigin(0.5);

    this.input.keyboard.once("keydown-SPACE", () => {
      this.scene.start("Game", {
        wordIndex: this.nextWordIndex,
        score: this.score,
      });
    });
  }
}
