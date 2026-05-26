/**
 * CoinManager.js — Creates, collects, and respawns coins
 *
 * Coins are defined as objects on the Tiled "objects" layer.
 * They use overlap detection (the player walks through them).
 * On collection: play coin sound, destroy the coin sprite.
 * On reset: recreate all coins from the map data.
 *
 * Usage:
 *   const cm = new CoinManager(scene, map, player);
 *   // in scene.resetScene():
 *   cm.respawnAllCoins();
 */

window.CoinManager = class CoinManager {

    /**
     * @param {Phaser.Scene} scene
     * @param {Phaser.Tilemaps.Tilemap} map
     * @param {Phaser.Physics.Arcade.Sprite} player
     */
    constructor(scene, map, player) {
        this.scene = scene;
        this.map = map;
        this.player = player;
        this.C = window.GAME_CONFIG;

        // Group to hold all active coin sprites
        this.coins = scene.physics.add.staticGroup();
        this.coinData = [];  // raw object positions from Tiled (for respawning)

        this._createCoins();
    }

    /** Read coin objects from the map and create sprites */
    _createCoins() {
        const C = this.C;

        // Extract coin objects from the objects layer
        const objectLayer = this.map.getObjectLayer(C.OBJECTS_LAYER_NAME);
        if (!objectLayer) return;

        // Filter for coin objects by name (or by GID as a fallback)
        const coinObjects = objectLayer.objects.filter(
            (obj) => obj.name === C.COIN_OBJECT_NAME || obj.gid === C.COIN_GID
        );

        coinObjects.forEach((obj) => {
            // Tiled uses the bottom-edge as the y coordinate for objects.
            // Phaser sprites are positioned by their center (or top-left).
            // Since these are 70×70 tiles, we subtract the height to get top-left,
            // then add half to get center.
            const x = obj.x;
            const y = obj.y - obj.height / 2;  // obj.y is bottom-edge in Tiled

            const coin = this.coins.create(x, y, C.COIN_SPRITE_KEY);
            coin.setDepth(5);
            coin.refreshBody();

            // Store raw data for respawning
            this.coinData.push({ x, y });
        });

        // Set up overlap detection — player passes through coins
        this.scene.physics.add.overlap(
            this.player,
            this.coins,
            this._onCollect,
            null,
            this
        );
    }

    /** Callback when the player overlaps a coin */
    _onCollect(player, coin) {
        // Play coin sound
        this.scene.sound.play(this.C.COIN_SOUND_KEY);

        // Remove the coin from the scene
        coin.destroy();
    }

    /** Destroy remaining coins and recreate all from stored data (for reset) */
    respawnAllCoins() {
        const C = this.C;

        // Destroy any coins still in the group
        this.coins.clear(true, true);

        // Recreate from stored positions
        this.coinData.forEach((pos) => {
            const coin = this.coins.create(pos.x, pos.y, C.COIN_SPRITE_KEY);
            coin.setDepth(5);
            coin.refreshBody();
        });
    }
};
