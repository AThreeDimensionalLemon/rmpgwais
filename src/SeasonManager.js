/**
 * SeasonManager.js — Handles switching between the four seasonal variants
 *
 * Each season owns tilemap layers (fore, det) and one physics collider.
 * Only the active season's layers are visible and its collider is enabled.
 * Depth values ensure correct Z-order: det (1) < fore (2).
 */

window.SeasonManager = class SeasonManager {

    /**
     * @param {Phaser.Scene} scene
     * @param {Phaser.Tilemaps.Tilemap} map
     * @param {Phaser.Physics.Arcade.Sprite} player — Player sprite for colliders
     */
    constructor(scene, map, player) {
        this.scene = scene;
        this.map = map;
        this.player = player;
        this.C = window.GAME_CONFIG;

        this.currentIndex = this.C.SEASONS.indexOf(this.C.STARTING_SEASON);
        this.seasonData = {};

        this._buildAll();
    }

    _buildAll() {
        const C = this.C;

        C.SEASONS.forEach((season) => {
            const foreName = C.FORE_LAYER.replace("{season}", season);
            const detName  = C.DET_LAYER.replace("{season}", season);

            // Retrieve the tileset objects registered in Level1.create()
            const terrainTileset = this.map.getTileset(season + "_terrain");
            const detailTileset  = this.map.getTileset("detail");

            // Create layers — order matters for depth:
            // det is created first (rendered behind), fore second (rendered on top)
            const detLayer  = this.map.createLayer(detName,  [detailTileset]);
            const foreLayer = this.map.createLayer(foreName, [terrainTileset, detailTileset]);

            // Explicit depth values enforce Z-order regardless of creation order
            // back(0) < det(1) < fore(2) < coins(5) < player(10)
            detLayer.setDepth(1);
            foreLayer.setDepth(2);

            // ── Set collision per-tile using local IDs ──────
            // tile.index is the GLOBAL ID; convert to local by subtracting firstgid
            foreLayer.forEachTile((tile) => {
                if (tile.index === 0) return;

                if (tile.index >= terrainTileset.firstgid &&
                    tile.index < terrainTileset.firstgid + terrainTileset.total) {
                    const localId = tile.index - terrainTileset.firstgid;
                    if (C.COLLIDES_TILES.includes(localId)) {
                        tile.setCollision(true, true, true, true);
                    }
                }
                // Detail tiles on fore layer: no collision (default)
            });

            // ── One-way platforms (summer only) ──────────────
            if (season === "summer") {
                this._setOneWayPlatforms(foreLayer, terrainTileset, C.PLATFORM_TILE_ID);
            }

            // ── Create the physics collider ────────────────
            let collider;
            if (season === "spring") {
                // Spring needs an exit-tile callback on its collider.
                // The collider fires when the player hits a solid tile;
                // we check if that tile is the exit.
                const exitGlobalId = C.EXIT_TILE_ID + terrainTileset.firstgid;
                collider = this.scene.physics.add.collider(
                    this.player, foreLayer,
                    (player, tile) => {
                        if (tile && tile.index === exitGlobalId) {
                            if (this.scene.onExit) {
                                this.scene.onExit();
                            }
                        }
                    }
                );
            } else {
                collider = this.scene.physics.add.collider(this.player, foreLayer);
            }

            this.seasonData[season] = {
                foreLayer: foreLayer,
                detLayer: detLayer,
                collider: collider
            };
        });

        // ── Show only the starting season ──────────────────
        C.SEASONS.forEach((season) => {
            const data = this.seasonData[season];
            if (season === C.STARTING_SEASON) {
                this._showSeason(data);
                data.collider.active = true;
            } else {
                this._hideSeason(data);
                data.collider.active = false;
            }
        });
    }

    /**
     * Override specific tiles to be one-way platforms:
     * collision only from the top face.
     * (left=false, right=false, up=true, down=false)
     */
    _setOneWayPlatforms(layer, terrainTileset, platformTileId) {
        const targetGlobalId = platformTileId + terrainTileset.firstgid;

        layer.forEachTile((tile) => {
            if (tile.index === targetGlobalId) {
                tile.setCollision(false, false, true, false);
            }
        });
    }

    _hideSeason(data) {
        if (data.foreLayer) data.foreLayer.setVisible(false);
        if (data.detLayer) data.detLayer.setVisible(false);
    }

    _showSeason(data) {
        if (data.foreLayer) data.foreLayer.setVisible(true);
        if (data.detLayer) data.detLayer.setVisible(true);
    }

    /** Get the name of the currently active season */
    getActiveSeason() {
        return this.C.SEASONS[this.currentIndex];
    }

    /**
     * Switch season by a relative offset in the SEASONS cycle.
     * @param {number} direction — -1 (backward), +1 (forward), +2 (opposite)
     */
    switchSeason(direction) {
        const C = this.C;
        const oldSeason = C.SEASONS[this.currentIndex];

        const oldData = this.seasonData[oldSeason];
        this._hideSeason(oldData);
        oldData.collider.active = false;

        // Advance with modular wrapping (handles negative offsets)
        this.currentIndex = (
            (this.currentIndex + direction) % C.SEASONS.length + C.SEASONS.length
        ) % C.SEASONS.length;

        const newSeason = C.SEASONS[this.currentIndex];
        const newData = this.seasonData[newSeason];
        this._showSeason(newData);
        newData.collider.active = true;
    }

    /**
     * Force-set the active season by name (used on reset).
     * @param {string} seasonName
     */
    setActiveSeason(seasonName) {
        const C = this.C;

        C.SEASONS.forEach((s) => {
            const data = this.seasonData[s];
            this._hideSeason(data);
            data.collider.active = false;
        });

        this.currentIndex = C.SEASONS.indexOf(seasonName);
        const data = this.seasonData[seasonName];
        this._showSeason(data);
        data.collider.active = true;
    }
};
