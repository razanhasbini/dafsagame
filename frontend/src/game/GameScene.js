// src/game/GameScene.js
import Phaser from "phaser";

export default class GameScene extends Phaser.Scene {
  constructor() {
    super("Game");
  }

  init(data) {
    this.score = data?.score ?? 0;
    this.words = [];
    this.globalIndex = 0;

    this.currentWord = "";
    this.previousWord = null;

    this.currentCharIndex = 0;
    this.progress = "";
    this.letters = [];

    // >>> MENU CODE ADDED >>>
    this.isPaused = false;
  }

  async create() {
    this.width = this.scale.width;
    this.height = this.scale.height;

    // ==========================
    // BACKGROUND – full width
    // ==========================
    this.bg1 = this.add.image(0, 0, "forest").setOrigin(0, 0);
    this.bg2 = this.add.image(0, 0, "forest").setOrigin(0, 0);

    const scaleY = this.height / this.bg1.height;
    this.bg1.setScale(scaleY);
    this.bg2.setScale(scaleY);

    this.bg1.displayWidth = this.width;
    this.bg2.displayWidth = this.width;
    this.bg2.x = this.bg1.displayWidth;
    this.bgWidth = this.bg1.displayWidth;

    // ==========================
    // GROUND + PLAYER
    // ==========================
    this.groundY = this.height - 32;
    this.player = this.add
      .image(this.width * 0.2, this.groundY, "player")
      .setOrigin(0.5, 1)
      .setScale(0.65);

    // ==========================
    // HUD
    // ==========================
    this.wordLabel = this.add.text(24, 20, "Target:", {
      fontSize: "28px",
      color: "#fff",
      fontFamily: "monospace"
    });

    this.progressLabel = this.add.text(24, 60, "Progress:", {
      fontSize: "20px",
      color: "#aaa",
      fontFamily: "monospace"
    });

    this.scoreLabel = this.add.text(24, 90, "Score: " + this.score, {
      fontSize: "20px",
      color: "#f97316",
      fontFamily: "monospace"
    });

    // ==========================
    // Jump ONLY
    // ==========================
    this.spaceKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );
    this.isJumping = false;
    this.jumpTime = 0;
    this.jumpOffset = 0;

    // >>> MENU CODE ADDED >>>
    this.escKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.ESC
    );

    // ==========================
    // LOAD WORD LIST
    // ==========================
    try {
      const res = await fetch("/api/levels").then(r => r.json());
      if (Array.isArray(res.words)) {
        this.words = res.words;
      } else if (Array.isArray(res)) {
        this.words = res;
      } else {
        this.words = ["cat"];
      }
    } catch (e) {
      console.error("Failed to load levels", e);
      this.words = ["cat"];
    }

    // >>> MENU CODE ADDED >>>
   
    this.createPauseMenu();

    this.startNewWord();
  }

  // ==========================
  // WORD PROGRESSION
  // ==========================
  startNewWord() {
    if (this.globalIndex >= this.words.length) {
      this.globalIndex = 0;
    }

    this.currentWord = this.words[this.globalIndex];

    if (this.previousWord) {
      let overlap = 0;
      while (
        overlap < this.previousWord.length &&
        this.currentWord.startsWith(this.previousWord.slice(0, overlap + 1))
      ) {
        overlap++;
      }
      this.currentCharIndex = overlap;
      this.progress = this.currentWord.slice(0, overlap);
    } else {
      this.currentCharIndex = 0;
      this.progress = "";
    }

    this.previousWord = this.currentWord;

    this.wordLabel.setText("Target: " + this.currentWord);
    this.progressLabel.setText("Progress: " + this.progress);
    this.scoreLabel.setText("Score: " + this.score);

    this.letters.forEach(l => l.sprite.destroy());
    this.letters = [];

    if (this.spawnTimer) this.spawnTimer.remove();
    this.spawnTimer = this.time.addEvent({
      delay: 1400,
      loop: true,
      callback: () => this.spawnLetter()
    });
  }

  // ==========================
  // LETTER SPAWN
  // ==========================
  spawnLetter() {
    const alphabet = "abcdefghijklmnopqrstuvwxyz".split("");

    const expected = this.currentWord[this.currentCharIndex];
    let char;

    const previousLetters = this.currentWord.slice(0, this.currentCharIndex).split("");

    const wrongLetters = alphabet.filter(
      c => c !== expected && !previousLetters.includes(c)
    );

    if (Math.random() < 0.5) {
      char = expected;
    } else {
      char = wrongLetters[Math.floor(Math.random() * wrongLetters.length)];
    }

    const sprite = this.add.image(
      this.width + 150,
      this.groundY - 70,
      "letter_" + char
    );

    sprite.setOrigin(0.5, 1);
    sprite.setScale(0.2);

    this.letters.push({
      sprite,
      char,
      x: this.width + 150
    });
  }

  // ==========================
  // PICKUP / FAIL
  // ==========================
  handlePickup(letter) {
    const expected = this.currentWord[this.currentCharIndex];

    if (letter.char !== expected) return this.failRun("Wrong letter");

    letter.sprite.destroy();
    this.letters = this.letters.filter(l => l !== letter);

    this.progress += letter.char;
    this.currentCharIndex++;

    this.progressLabel.setText("Progress: " + this.progress);

    if (this.currentCharIndex >= this.currentWord.length) {
      this.score += 10;
      this.globalIndex++;
      this.startNewWord();
    }
  }

  failRun(reason) {
    this.scene.start("Fail", {
      word: this.currentWord,
      progress: this.progress,
      score: this.score,
      reason
    });
  }

  // >>> MENU CODE ADDED >>>
  createPauseMenu() {
    this.pauseContainer = this.add.container(0, 0).setDepth(9999);

    const overlay = this.add.rectangle(
      0,
      0,
      this.width,
      this.height,
      0x000000,
      0.75
    ).setOrigin(0);

    const title = this.add.text(
      this.width / 2,
      this.height / 2 - 180,
      "PAUSED – DAFSA MENU",
      {
        fontSize: "32px",
        color: "#facc15",
        fontFamily: "monospace"
      }
    ).setOrigin(0.5);

    const makeButton = (label, offsetY, handler) => {
      const btn = this.add.text(
        this.width / 2,
        this.height / 2 + offsetY,
        label,
        {
          fontSize: "24px",
          color: "#fff",
          backgroundColor: "#1e293b",
          padding: { x: 16, y: 8 },
          fontFamily: "monospace"
        }
      ).setOrigin(0.5)
       .setInteractive({ useHandCursor: true });

      btn.on("pointerdown", handler);
      return btn;
    };

    const b1 = makeButton("Add Word", -60, () => this.uiAddWord());
    const b2 = makeButton("Search Word", -10, () => this.uiSearchWord());
    const b3 = makeButton("Minimize DAFSA", 40, () => this.uiMinimize());
    const b4 = makeButton("Show Stats", 90, () => this.uiShowStats());
    const b5 = makeButton("Show Graph (console)", 140, () => this.uiShowGraph());
    const b6 = makeButton("Resume Game (ESC)", 200, () => this.resumeGame());

    this.pauseContainer.add([overlay, title, b1, b2, b3, b4, b5, b6]);

    this.pauseContainer.setVisible(false);
  }

  pauseGame() {
    this.isPaused = true;
    if (this.spawnTimer) this.spawnTimer.paused = true;
    this.pauseContainer.setVisible(true);
  }

  resumeGame() {
    this.isPaused = false;
    if (this.spawnTimer) this.spawnTimer.paused = false;
    this.pauseContainer.setVisible(false);
  }

  togglePause() {
    if (this.isPaused) this.resumeGame();
    else this.pauseGame();
  }

  // >>> MENU BUTTON ACTIONS >>>
  async uiAddWord() {
    const w = window.prompt("Enter new word:");
    if (!w) return;

    const res = await fetch("/api/add_word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: w })
    });
    const data = await res.json();

    if (data.error) window.alert("Error: " + data.error);
    else window.alert("Added: " + data.added);
  }

  async uiSearchWord() {
    const w = window.prompt("Search:");
    if (!w) return;

    const res = await fetch("/api/search?word=" + w);
    const data = await res.json();

    window.alert(data.found ? "Found!" : "NOT in language");
  }

  async uiMinimize() {
    const res = await fetch("/api/minimize", { method: "POST" });
    const data = await res.json();
    window.alert(
      `Before: ${data.before.states} states\nAfter: ${data.after.states} states`
    );
  }

  async uiShowStats() {
    const res = await fetch("/api/stats");
    const data = await res.json();

    window.alert(
      `States: ${data.states}\nTransitions: ${data.transitions}`
    );
  }

  async uiShowGraph() {
    const res = await fetch("/api/graph");
    const data = await res.json();

    console.log("DAFSA GRAPH:", data);
    window.alert("Graph printed to console.");
  }

  // ==========================
  // UPDATE LOOP
  // ==========================
  update(time, delta) {
    // >>> MENU CODE ADDED >>>
    if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
      this.togglePause();
    }
    if (this.isPaused) return;

    const dt = delta / 16.666;

    // scroll background
    this.bg1.x -= 2;
    this.bg2.x -= 2;
    if (this.bg1.x + this.bgWidth < 0) {
      this.bg1.x = this.bg2.x + this.bgWidth;
    }
    if (this.bg2.x + this.bgWidth < 0) {
      this.bg2.x = this.bg1.x + this.bgWidth;
    }

    // jumping
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && !this.isJumping) {
      this.isJumping = true;
      this.jumpTime = 0;
    }

    if (this.isJumping) {
      this.jumpTime += delta;
      const t = this.jumpTime / 450;
      if (t >= 1) {
        this.isJumping = false;
        this.jumpOffset = 0;
      } else {
        this.jumpOffset = -80 * Math.sin(Math.PI * t);
      }
    }

    this.player.y = this.groundY + this.jumpOffset;

    // letters
    this.letters.forEach(letter => {
      letter.x -= dt * 6;
      letter.sprite.x = letter.x;

      const dx = Math.abs(letter.sprite.x - this.player.x);
      const dy = Math.abs(letter.sprite.y - this.player.y);

      if (!this.isJumping && dx < 40 && dy < 100) {
        this.handlePickup(letter);
      }

      if (letter.x < -200) {
        letter.sprite.destroy();
      }
    });

    this.letters = this.letters.filter(l => l.sprite.active);
  }
}
