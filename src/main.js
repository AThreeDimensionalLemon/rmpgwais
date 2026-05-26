/**
 * main.js — Phaser Game configuration and startup
 *
 * This is the entry point that creates the Phaser.Game instance.
 * TILE_BIAS is set in Level1.create() rather than here (not a valid
 * config property for Phaser's arcade physics config).
 */

(function () {
    "use strict";

    const C = window.GAME_CONFIG;

    const config = {
        type: Phaser.AUTO,
        width: C.GAME_WIDTH,
        height: C.GAME_HEIGHT,

        parent: "phaser-game",

        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_HORIZONTALLY
        },

        pixelArt: true,

        physics: {
            default: "arcade",
            arcade: {
                gravity: { y: C.GRAVITY }
            }
        },

        scene: [window.Level1]
    };

    const game = new Phaser.Game(config);
})();
