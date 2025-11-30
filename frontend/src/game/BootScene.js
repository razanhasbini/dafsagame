import Phaser from "phaser";

export default class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }

  preload() {
    // Load only the loading bar assets here (optional)
  }

  create() {
    // Immediately go to PreloadScene
    this.scene.start("Preload");
  }
}
