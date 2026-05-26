/**
 * SoundManager.js — Walk and coin sound effects
 *
 * Walk sound: plays while the player is moving on the ground.
 *   Stops when the player is airborne or not pressing a direction.
 *   Only plays if not already playing (prevents overlapping sounds).
 *
 * Coin sound: triggered by CoinManager on collection.
 *
 * Usage:
 *   const sm = new SoundManager(scene, playerController);
 *   // in scene.update():
 *   sm.update();
 */

window.SoundManager = class SoundManager {

    /**
     * @param {Phaser.Scene} scene
     * @param {PlayerController} playerController
     */
    constructor(scene, playerController) {
        this.scene = scene;
        this.pc = playerController;
        this.C = window.GAME_CONFIG;

        // Walk sound is looped; we start/stop it based on movement state
        this.walkSound = scene.sound.add(this.C.WALK_SOUND_KEY, { loop: true });
    }

    /** Called every frame — manages walk sound playback */
    update() {
        const shouldPlay = this.pc.isMoving() && this.pc.isOnFloor();

        if (shouldPlay && !this.walkSound.isPlaying) {
            this.walkSound.play();
        } else if (!shouldPlay && this.walkSound.isPlaying) {
            this.walkSound.stop();
        }
    }
};
