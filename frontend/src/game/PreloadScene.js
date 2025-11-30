// src/game/PreloadScene.js
export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super("Preload");
  }

  preload() {
    const centerX = this.scale.width / 2;

    this.add.text(centerX, 80, "Loading...", {
      fontFamily: "monospace",
      fontSize: "24px",
      color: "#e5e7eb"
    }).setOrigin(0.5);

    // Background
    this.load.image("forest", "assets/forest.png");

    // Player (static gif, how it was originally)
    this.load.image("player", "assets/player.gif");

    // Letter images: a.png, b.png, ..., z.png in /public/assets
    const letters = "abcdefghijklmnopqrstuvwxyz".split("");
    letters.forEach(ch => {
      this.load.image(`letter_${ch}`, `assets/${ch}.png`);
    });
  }

  create() {
    this.scene.start("Game");
  }
}
