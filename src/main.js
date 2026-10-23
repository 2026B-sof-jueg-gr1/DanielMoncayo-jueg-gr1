"use strict";
const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: W,
  height: H,
  parent: "game",
  backgroundColor: "#000000",
  pixelArt: true,
  roundPixels: true,
  physics: { default: "arcade", arcade: { gravity: { y: 1300 }, debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, TitleScene, SelectScene, IntroScene, GameScene, EndScene],
});
