/**
 * Level1.js — Main game scene for "Four Dimensional Dimensioning Dimensions"
 *
 * Handles asset loading, world creation, and delegates per-frame logic
 * to the manager classes (SeasonManager, PlayerController, CoinManager,
 * ParticleSystem, SoundManager).
 *
 * Depth (Z-order): det(1) < fore(2) < coins(5) < player(10) < particles(15)
 */

window.Level1 = new Phaser.Class({

    Extends: Phaser.Scene,

    initialize: function Level1() {
        Phaser.Scene.call(this, { key: "Level1" });
    },

    // ═══════════════════════════════════════════════════════
    //  PRELOAD
    // ═══════════════════════════════════════════════════════

    preload: function () {
        const C = window.GAME_CONFIG;

        this.load.tilemapTiledJSON(C.MAP_KEY, C.MAP_JSON);

        Object.values(C.TILESETS).forEach((ts) => {
            this.load.image(ts.key, ts.img);
        });

        this.load.image(C.PLAYER_SPRITE_KEY, C.PLAYER_SPRITE_IMG);
        this.load.image(C.COIN_SPRITE_KEY, C.COIN_SPRITE_IMG);
        this.load.audio(C.COIN_SOUND_KEY, C.COIN_SOUND_FILE);
        this.load.image(C.PARTICLE_IMG_KEY, C.PARTICLE_IMG);
        this.load.audio(C.WALK_SOUND_KEY, C.WALK_SOUND_FILE);
    },

    // ═══════════════════════════════════════════════════════
    //  CREATE
    // ═══════════════════════════════════════════════════════

    create: function () {
        const C = window.GAME_CONFIG;

        // ── Physics world ─────────────────────────────────
        this.physics.world.gravity.y = C.GRAVITY;
        this.physics.world.TILE_BIAS = C.TILE_BIAS;

        this.physics.world.setBounds(
            0, 0,
            C.MAP_WIDTH_TILES * C.TILE_SIZE,
            C.MAP_HEIGHT_TILES * C.TILE_SIZE
        );

        // ── Tilemap ───────────────────────────────────────
        this.map = this.make.tilemap({ key: C.MAP_KEY });

        // Register each tileset image with the tilemap
        Object.values(C.TILESETS).forEach((ts) => {
            this.map.addTilesetImage(ts.key, ts.key);
        });

        // ── Player Controller (creates the player sprite) ─
        // Must be created before SeasonManager because colliders
        // need a reference to the player sprite.
        this.playerController = new window.PlayerController(this, null);

        // Player renders on top of all tilemap layers
        this.playerController.sprite.setDepth(10);

        // ── Season Manager (creates layers & colliders) ────
        this.seasonManager = new window.SeasonManager(
            this, this.map, this.playerController.sprite
        );

        // Wire the season manager into PlayerController (deferred
        // because PlayerController was created before SeasonManager)
        this.playerController.seasonManager = this.seasonManager;

        // ── Coin Manager ──────────────────────────────────
        this.coinManager = new window.CoinManager(
            this, this.map, this.playerController.sprite
        );

        // ── Particle System ───────────────────────────────
        this.particleSystem = new window.ParticleSystem(this, this.playerController);

        // ── Sound Manager ─────────────────────────────────
        this.soundManager = new window.SoundManager(this, this.playerController);

        // ── Camera ────────────────────────────────────────
        this.cameras.main.setBounds(
            0, 0,
            C.MAP_WIDTH_TILES * C.TILE_SIZE,
            C.MAP_HEIGHT_TILES * C.TILE_SIZE
        );
        this.cameras.main.startFollow(
            this.playerController.sprite,
            false, C.CAMERA_LERP_X, C.CAMERA_LERP_Y
        );

        // ── Exit guard ────────────────────────────────────
        this._exitTriggered = false;
    },

    // ═══════════════════════════════════════════════════════
    //  UPDATE
    // ═══════════════════════════════════════════════════════

    update: function () {
        this.playerController.update();
        this.particleSystem.update();
        this.soundManager.update();
    },

    // ═══════════════════════════════════════════════════════
    //  EXIT — Called when the player touches the exit tile
    // ═══════════════════════════════════════════════════════

    onExit: function () {
        const C = window.GAME_CONFIG;

        if (this._exitTriggered) return;
        this._exitTriggered = true;

        const text = this.add.text(
            C.END_TEXT_X, C.END_TEXT_Y,
            C.END_TEXT,
            {
                fontSize: C.END_TEXT_SIZE + "px",
                color: C.END_TEXT_COLOR,
                align: "center"
            }
        ).setOrigin(0.5).setDepth(20);

        this.time.delayedCall(C.END_DELAY_MS, () => {
            text.destroy();
            this._exitTriggered = false;
            this.resetScene();
        });
    },

    // ═══════════════════════════════════════════════════════
    //  RESET — Teleport player, respawn coins, force Spring
    // ═══════════════════════════════════════════════════════

    resetScene: function () {
        const C = window.GAME_CONFIG;

        this.playerController.resetPosition();
        this.coinManager.respawnAllCoins();
        this.seasonManager.setActiveSeason(C.STARTING_SEASON);
    }
});
