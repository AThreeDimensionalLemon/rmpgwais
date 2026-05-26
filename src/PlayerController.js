/**
 * PlayerController.js — Manages the player sprite, movement, jumping,
 * and the core season-switching mechanic.
 *
 * The season switch happens at the moment the player jumps:
 *   - Jump + Left  → switch one season backward
 *   - Jump + Right → switch one season forward
 *   - Jump + Neutral → switch two seasons forward (opposite)
 *
 * Usage:
 *   const pc = new PlayerController(scene, seasonManager);
 *   // in scene.update():
 *   pc.update();
 */

window.PlayerController = class PlayerController {

    /**
     * @param {Phaser.Scene} scene
     * @param {SeasonManager} seasonManager — needed to trigger season switches
     */
    constructor(scene, seasonManager) {
        this.scene = scene;
        this.seasonManager = seasonManager;
        this.C = window.GAME_CONFIG;

        // ── Create the player sprite ──────────────────────
        const startX = this.C.GAME_WIDTH / 2;
        const startY = this.C.MAP_HEIGHT_TILES * this.C.TILE_SIZE - this.C.GAME_HEIGHT / 4;

        this.sprite = scene.physics.add.sprite(startX, startY, this.C.PLAYER_SPRITE_KEY);
        this.initialX = startX;
        this.initialY = startY;

        // ── Physics configuration ──────────────────────────
        this.sprite.body.setGravityY(this.C.GRAVITY);
        this.sprite.body.setMaxVelocity(this.C.PLAYER_MAX_SPEED, 10000);
        this.sprite.body.setDragX(this.C.PLAYER_DRAG);

        // Prevent the player from walking off the top or bottom of the map
        this.sprite.setCollideWorldBounds(true);

        // ── Input ─────────────────────────────────────────
        this.cursors = scene.input.keyboard.createCursorKeys();
        this.resetKey = scene.input.keyboard.addKey(this.C.RESET_KEY);

        // Track whether the player has already jumped this press
        // to avoid double-switching
        this._jumpConsumed = false;
    }

    /** Called every frame from the scene's update() */
    update() {
        const body = this.sprite.body;
        const cursors = this.cursors;

        // ── Horizontal movement ───────────────────────────
        if (cursors.left.isDown) {
            body.setAccelerationX(-this.C.PLAYER_ACCELERATION);
            this.sprite.setFlipX(true);
        } else if (cursors.right.isDown) {
            body.setAccelerationX(this.C.PLAYER_ACCELERATION);
            this.sprite.setFlipX(false);
        } else {
            // No direction held — decelerate via drag
            body.setAccelerationX(0);
        }

        // ── Jump + Season Switch ──────────────────────────
        // The jump is evaluated at the moment the Up key is pressed.
        // Direction held simultaneously determines the season switch.
        const justPressedJump = Phaser.Input.Keyboard.JustDown(cursors.up);

        if (justPressedJump && body.onFloor()) {
            // Apply jump impulse
            body.setVelocityY(-this.C.PLAYER_JUMP_VELOCITY);

            // Determine season switch based on held direction
            if (cursors.left.isDown) {
                this.seasonManager.switchSeason(-1);  // backward
            } else if (cursors.right.isDown) {
                this.seasonManager.switchSeason(1);   // forward
            } else {
                this.seasonManager.switchSeason(2);    // opposite
            }

            // Emit a custom event so ParticleSystem can spawn jump particles
            this.scene.events.emit("playerJump");
        }

        // ── Reset (R key) ─────────────────────────────────
        if (Phaser.Input.Keyboard.JustDown(this.resetKey)) {
            this.scene.resetScene();
        }
    }

    /** Whether the player is moving horizontally */
    isMoving() {
        return this.cursors.left.isDown || this.cursors.right.isDown;
    }

    /** Whether the player is standing on a surface */
    isOnFloor() {
        return this.sprite.body.onFloor();
    }

    /** Teleport back to the start and zero out velocity */
    resetPosition() {
        this.sprite.setPosition(this.initialX, this.initialY);
        this.sprite.body.setVelocity(0, 0);
        this.sprite.body.setAccelerationX(0);
    }
};
