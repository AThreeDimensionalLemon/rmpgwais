/**
 * constants.js — Central configuration for "Four Dimensional Dimensioning Dimensions"
 *
 * All magic numbers live here so they're easy to find and tune.
 * Other modules read from window.GAME_CONFIG at runtime.
 */

window.GAME_CONFIG = {

    // ── Viewport ──────────────────────────────────────────
    GAME_WIDTH: 2240,
    GAME_HEIGHT: 1400,

    // ── Map ───────────────────────────────────────────────
    MAP_KEY: "level1",
    MAP_JSON: "assets/maps/map.json",
    MAP_WIDTH_TILES: 96,
    MAP_HEIGHT_TILES: 20,
    TILE_SIZE: 70,

    // ── Tilesets (must match the names inside map.json) ───
    TILESETS: {
        summer:  { key: "summer_terrain",  img: "assets/maps/spritesheet_terrain_summer.png",  firstgid: 1   },
        fall:    { key: "fall_terrain",    img: "assets/maps/spritesheet_terrain_fall.png",     firstgid: 50  },
        winter:  { key: "winter_terrain",  img: "assets/maps/spritesheet_terrain_winter.png",  firstgid: 99  },
        spring:  { key: "spring_terrain",  img: "assets/maps/spritesheet_terrain_spring.png",  firstgid: 148 },
        detail:  { key: "detail",          img: "assets/maps/spritesheet_detail.png",           firstgid: 197 }
    },

    // ── Tileset geometry (shared by all terrain tilesets) ─
    TILESET_COLUMNS: 7,
    TILESET_ROWS: 7,
    TILESET_TILE_COUNT: 49,
    TILESET_IMAGE_SIZE: 512,
    DETAIL_COLUMNS: 5,
    DETAIL_ROWS: 5,
    DETAIL_TILE_COUNT: 25,
    DETAIL_IMAGE_SIZE: 350,

    // ── Seasons ───────────────────────────────────────────
    // Cycle order: index 0 → 1 → 2 → 3 → 0
    SEASONS: ["spring", "summer", "fall", "winter"],
    STARTING_SEASON: "spring",

    // Layer-name patterns — {season} is replaced at runtime
    FORE_LAYER:  "fore_{season}",
    DET_LAYER:   "det_{season}",
    BACK_LAYER:  "back_{season}",

    // ── Player physics ───────────────────────────────────
    PLAYER_SPRITE_KEY: "player",
    PLAYER_SPRITE_IMG: "assets/player/tempSprite_walk_player.png",
    GRAVITY: 1500,
    PLAYER_ACCELERATION: 500,
    PLAYER_DRAG: 1500,
    PLAYER_MAX_SPEED: 500,
    PLAYER_JUMP_VELOCITY: 1000,

    // ── Camera ────────────────────────────────────────────
    CAMERA_LERP_X: 0.25,
    CAMERA_LERP_Y: 0.25,

    // ── Physics tuning ────────────────────────────────────
    TILE_BIAS: 48,

    // ── Collision tile IDs (local to each terrain tileset) ─
    // Every 7th tile (6,13,20,27,34,41,48) is non-solid
    COLLIDES_TILES: [
        0,1,2,3,4,5,7,8,9,10,11,12,
        14,15,16,17,18,19,21,22,23,24,25,26,
        28,29,30,31,32,33,35,36,37,38,39,40,
        42,43,44,45,46,47
    ],

    // ── Special tiles (local IDs within their tileset) ────
    PLATFORM_TILE_ID: 12,   // summer_terrain — one-way platform
    EXIT_TILE_ID: 12,       // spring_terrain — level exit

    // ── Coins ─────────────────────────────────────────────
    COIN_OBJECT_NAME: "coin",
    COIN_GID: 217,
    COIN_SPRITE_KEY: "coin",
    COIN_SPRITE_IMG: "assets/maps/sprite_coin.png",
    COIN_SOUND_KEY: "coin_sound",
    COIN_SOUND_FILE: "assets/maps/sound_coin.ogg",
    OBJECTS_LAYER_NAME: "objects",

    // ── Particles ─────────────────────────────────────────
    PARTICLE_IMG_KEY: "walk_particle",
    PARTICLE_IMG: "assets/player/sprite_walkParticle_player.png",

    RUN_PARTICLE: {
        frequency: 50,
        lifespan: { min: 250, max: 750 },
        scale: { start: 0.125, end: 0.1 },
        speedY: { min: -50, max: -25 },
        rotate: { start: 0, end: 359 }
    },

    JUMP_PARTICLE: {
        count: 10,
        lifespan: { min: 250, max: 750 },
        scale: { start: 0.125, end: 0.1 },
        speedX: { min: -250, max: 250 },
        speedY: { min: -50, max: -25 },
        rotate: { start: 0, end: 359 }
    },

    // ── Sound ─────────────────────────────────────────────
    WALK_SOUND_KEY: "walk_sound",
    WALK_SOUND_FILE: "assets/player/sound_walk_player.ogg",

    // ── End state ─────────────────────────────────────────
    END_TEXT: "Level complete!",
    END_TEXT_X: 5000,
    END_TEXT_Y: 700,
    END_TEXT_SIZE: 96,
    END_TEXT_COLOR: "#ffffff",
    END_DELAY_MS: 3000,

    // ── Reset key ─────────────────────────────────────────
    RESET_KEY: "R"
};
