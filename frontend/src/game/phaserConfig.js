import Phaser from "phaser";

import BootScene from "./BootScene";
import PreloadScene from "./PreloadScene";
import GameScene from "./GameScene";
import WordCompleteScene from "./WordCompleteScene";
import FailScene from "./FailScene";


export function createPhaserGame(parentId) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: parentId,
    backgroundColor: "#020617",

    scale: {
      mode: Phaser.Scale.RESIZE,           // FULL SCREEN DYNAMIC
      autoCenter: Phaser.Scale.CENTER_BOTH,
      parent: parentId,
      width: window.innerWidth,
      height: window.innerHeight
    },

    physics: {
      default: "arcade",
      arcade: { debug: false }
    },

    scene: [
      BootScene,
      PreloadScene,
      GameScene,
      WordCompleteScene,
      FailScene
    ]
  });
}
