/**
 * ParticleSystem.js — Run and jump particle effects
 *
 * Two particle emitters using the same texture:
 *   1. Run particles — continuous while moving on the ground
 *   2. Jump particles — single burst when the player jumps
 *
 * Phaser 3.60+ particle API uses `speed` (magnitude) + `angle` (direction)
 * rather than independent speedX / speedY in the emitter config.
 *
 * Usage:
 *   const ps = new ParticleSystem(scene, playerController);
 *   // in scene.update():
 *   ps.update();
 */

window.ParticleSystem = class ParticleSystem {

    /**
     * @param {Phaser.Scene} scene
     * @param {PlayerController} playerController — to read player state
     */
    constructor(scene, playerController) {
        this.scene = scene;
        this.pc = playerController;
        this.C = window.GAME_CONFIG;
        this.player = playerController.sprite;

        this._createRunEmitter();
        this._createJumpEmitter();
    }

    // ── Run Particles ──────────────────────────────────────────
    // Emits while the player is moving on the ground.
    // Particles drift upward from the player's feet.

    _createRunEmitter() {
        const cfg = this.C.RUN_PARTICLE;

        this.runEmitter = this.scene.add.particles(
            0, 0,
            this.C.PARTICLE_IMG_KEY,
            {
                // Follow the player's feet (offset by half sprite height)
                follow: this.player,
                followOffset: { y: this.player.displayHeight / 2 },

                frequency: cfg.frequency,
                lifespan: { min: cfg.lifespan.min, max: cfg.lifespan.max },
                scale: { start: cfg.scale.start, end: cfg.scale.end },

                // Speed magnitude + angle (270° = straight up)
                speed: { min: 25, max: 50 },
                angle: { min: 250, max: 290 },

                rotate: { start: cfg.rotate.start, end: cfg.rotate.end },
                emitting: false
            }
        );

        this.runEmitter.setDepth(15);
    }

    // ── Jump Particles ─────────────────────────────────────────
    // Fires a single burst of 10 particles when the player jumps.
    // Particles spread horizontally and drift upward.

    _createJumpEmitter() {
        const cfg = this.C.JUMP_PARTICLE;

        this.jumpEmitter = this.scene.add.particles(
            0, 0,
            this.C.PARTICLE_IMG_KEY,
            {
                follow: this.player,

                lifespan: { min: cfg.lifespan.min, max: cfg.lifespan.max },
                scale: { start: cfg.scale.start, end: cfg.scale.end },

                // Wide upward cone — fast particles spread horizontally,
                // slow particles go mostly upward
                speed: { min: 25, max: 250 },
                angle: { min: 220, max: 320 },

                rotate: { start: cfg.rotate.start, end: cfg.rotate.end },
                emitting: false
            }
        );

        this.jumpEmitter.setDepth(15);

        // Listen for the jump event from PlayerController
        this.scene.events.on("playerJump", this._onJump, this);
    }

    /** Burst jump particles at the player's position */
    _onJump() {
        this.jumpEmitter.explode(
            this.C.JUMP_PARTICLE.count,
            this.player.x,
            this.player.y
        );
    }

    /** Called every frame — controls run emitter on/off */
    update() {
        const shouldEmit = this.pc.isMoving() && this.pc.isOnFloor();
        this.runEmitter.emitting = shouldEmit;
    }
};
