# Four Dimensional Dimensioning Dimensions — Game Design Document

## Overview

Four Dimensional Dimensioning Dimensions is a 2D side-scrolling platformer built with Phaser 3 (Arcade Physics). The core mechanic is **season switching**: when the player jumps, they shift between four seasonal variants of the same level (Spring, Summer, Fall, Winter). Each season has its own terrain layout, meaning platforms appear, disappear, or reposition depending on the active season. The player must strategically jump (and choose a direction mid-air) to swap seasons mid-run, opening or closing pathways to progress through the level and collect coins.

---

## Game World

### Viewport & Camera

| Property | Value |
|---|---|
| Game resolution | 2240 × 1400 px |
| Scale mode | FIT (letterboxed to browser window) |
| Horizontal centering | Enabled |
| Pixel art mode | On (nearest-neighbor scaling) |
| Camera follow | Lerp (0.25, 0.25) on player sprite |
| Camera bounds | Full map (6720 × 1400 px) |

### Map

| Property | Value |
|---|---|
| Map dimensions | 96 × 20 tiles |
| Tile size | 70 × 70 px |
| Total pixel size | 6720 × 1400 px |
| Orientation | Orthogonal |
| Render order | Right-down |

### Seasons & Layer Structure

The level contains **four seasonal variants**, each composed of three tile layers:

| Layer Name Pattern | Purpose | Has Collision? | Visible by Default? |
|---|---|---|---|
| `fore_{season}` | Foreground terrain (primary collision surface) | Yes (tiles with `collides: true`) | Only active season |
| `det_{season}` | Detail/decoration layer (uses `detail` tileset) | No (detail tiles are non-colliding) | Only active season |
| `back_{season}` | Background (behind terrain) | No | Not yet implemented |

Layer Z-order (bottom to top): `back` → `det` → `fore` → `objects` (coins) → player.

**Only one season is active at a time.** When a season is inactive, all of its layers are hidden and its collider is disabled.

The season order cycles as: **Spring → Summer → Fall → Winter → Spring → …**

---

## Player Character

### Sprite

| Property | Value |
|---|---|
| Asset | `assets/player/tempSprite_walk_player.png` (static image) |
| Physics body | Arcade Physics dynamic body |
| Initial position | Center of viewport horizontally (`gameWidth / 2`), at `mapHeight - gameHeight / 4` from top |
| Max horizontal velocity | 500 px/s |

### Movement Physics

| Property | Value |
|---|---|
| Gravity | 1500 px/s² (downward) |
| Horizontal acceleration | 500 px/s² (applied while holding left/right) |
| Horizontal drag | 1500 px/s² (applied when no direction held) |
| Max horizontal speed | 500 px/s |
| Jump velocity | 1000 px/s (instantaneous upward impulse) |
| Jump condition | Player body must be `onFloor()` (touching ground from above) |

**Horizontal movement model:**
- Hold Left → apply `accelerationX = -500` until `maxVelocityX = 500` is reached.
- Hold Right → apply `accelerationX = +500` until `maxVelocityX = 500` is reached.
- Release both → set `accelerationX = 0`, apply `dragX = 1500` (rapid deceleration).

### Season Switching (Jump Direction → Target Season)

When the player jumps, the direction held mid-jump determines which season becomes active:

| Direction Held on Jump | Season Switch |
|---|---|
| Left | Switch **one season backward** in the cycle (e.g., Spring → Winter) |
| Right | Switch **one season forward** in the cycle (e.g., Spring → Summer) |
| No direction (neutral/up only) | Switch **two seasons forward** (opposite season, e.g., Spring → Fall) |

The cycle wraps around (Winter → backward = Fall, Winter → forward = Spring).

**This is the core mechanic.** The player must plan which season to land in, since each season has different terrain. Choosing the wrong season may leave the player with no ground to stand on, or may open a path that was blocked in the current season.

### Reset

| Input | Action |
|---|---|
| R key | Reset the scene |

Reset behavior:
1. Player teleports back to initial position (center-X, bottom quarter-Y of map).
2. Player velocity set to zero.
3. All coins are respawned (destroyed coins are recreated from map objects).
4. Active season is forced back to **Spring** regardless of current season.

---

## Collision System

### Terrain Collision

- Only tiles with the custom property `collides: true` participate in collision.
- Each season's `fore_{season}` layer is independently collidable.
- The `detail` tileset also contains tiles marked `collides: true`, but detail layers (`det_{season}`) do **not** have collision enabled in code — they are purely decorative.
- The Arcade Physics `TILE_BIAS` is set to **48** (increased from default of 8 to prevent fast-moving sprites from tunneling through tiles).

### Special Tile Behaviors

#### One-Way Platforms (`isPlatform` property)

- Tiles with `isPlatform: true` use **one-way collision**: collision only from the **top**.
- Implementation: `tile.setCollision(false, false, true, false)` — disables left, right, and bottom face collisions; only the top face collides.
- The player can jump through these platforms from below and land on top of them.
- Currently only **summer_terrain tile ID 12** has this property.

#### Exit Tiles (`isExit` property)

- Tiles with `isExit: true` trigger a **level-complete** event on collision.
- On contact: a "Level complete!" text appears at position (5000, 700) with font size 96, white color, centered.
- After 3 seconds, the text is destroyed and the scene resets (same as pressing R).
- Currently only **spring_terrain tile ID 12** has this property.

### Season Collider Management

Each season has its own physics collider between the player and that season's `fore` layer. When a season is active, its collider is enabled (`collider.active = true`); when inactive, the collider is disabled (`collider.active = false`). Only one season's collider is active at a time.

---

## Collectibles

### Coins

| Property | Value |
|---|---|
| Object name in Tiled | `coin` |
| Sprite asset | `assets/maps/sprite_coin.png` |
| Sound effect | `assets/maps/sound_coin.ogg` |
| Physics body | Static (does not move) |
| Collection method | Overlap detection (not collision — player passes through) |
| On collect | Play coin sound, destroy coin object |

Coins are defined as objects on the `objects` layer in the Tiled map. They are recreated on scene reset.

**Coin positions (Tiled coordinates, bottom-edge y):**

| Coin # | X | Y (bottom-edge) | Width | Height |
|---|---|---|---|---|
| 1 | 983 | 769 | 70 | 70 |
| 2 | 5107 | 1121 | 70 | 70 |
| 3 | 6581 | 1193 | 70 | 70 |

---

## Visual Effects

### Run Particles

| Property | Value |
|---|---|
| Asset | `assets/player/sprite_walkParticle_player.png` |
| Emitter position | Follows player sprite, offset Y by `playerHeight / 2` (at feet) |
| Frequency | 50 ms between emissions |
| Emit condition | Player is moving (left/right held) AND on floor |
| Stop condition | No direction held OR airborne |
| Lifespan | 250–750 ms (random) |
| Rotation | 0–359° (random) |
| Scale | 0.1–0.125 (random) |
| Speed Y | −25 to −50 px/s (random, upward drift) |

### Jump Particles

| Property | Value |
|---|---|
| Asset | `assets/player/sprite_walkParticle_player.png` |
| Emit condition | On jump (single burst of 10 particles) |
| Position | Center of player body |
| Lifespan | 250–750 ms (random) |
| Rotation | 0–359° (random) |
| Scale | 0.1–0.125 (random) |
| Speed X | −250 to 250 px/s (random) |
| Speed Y | −25 to −50 px/s (random) |

### Walk Sound

| Property | Value |
|---|---|
| Asset | `assets/player/sound_walk_player.ogg` |
| Play condition | Moving left/right AND on floor |
| Stop condition | No direction held OR airborne |
| Overlap prevention | Only plays if not already playing (`isPlaying` check) |

---

## Input Mapping

| Input | Action |
|---|---|
| Left arrow | Move left + switch season backward on jump |
| Right arrow | Move right + switch season forward on jump |
| Up arrow | Jump (if on floor) |
| R key | Reset scene |

Jump + direction is evaluated at the moment the Up key is pressed. The direction keys are checked simultaneously to determine the season switch target.

---

## End State

Upon touching an exit tile:
1. Display "Level complete!" text (white, 96px font, at map position 5000, 700).
2. Wait 3 seconds.
3. Destroy the text.
4. Reset the scene (return to start, respawn coins, force Spring season).

There is no win persistence or score tracking beyond the coin collection moment. The game loops back to its initial state after completion.

---

## Asset Manifest

### Map Assets (`assets/maps/`)

| File | Purpose |
|---|---|
| `map.json` | Tiled map export (JSON format, used by Phaser) |
| `map.tmx` | Tiled project source file (XML format, for editing in Tiled) |
| `spritesheet_terrain_spring.png` | Spring season terrain tileset (7 columns × 7 rows, 512×512 px) |
| `spritesheet_terrain_summer.png` | Summer season terrain tileset (7×7, 512×512 px) |
| `spritesheet_terrain_fall.png` | Fall season terrain tileset (7×7, 512×512 px) |
| `spritesheet_terrain_winter.png` | Winter season terrain tileset (7×7, 512×512 px) |
| `spritesheet_detail.png` | Decoration/detail tileset (5×5, 350×350 px) |
| `sprite_coin.png` | Coin collectible sprite |
| `sprite_exit.png` | Exit tile sprite |
| `sound_coin.ogg` | Coin pickup sound effect |

### Player Assets (`assets/player/`)

| File | Purpose |
|---|---|
| `tempSprite_walk_player.png` | Player sprite (static, used in place of animation) |
| `sprite_walkParticle_player.png` | Particle texture for run/jump effects |
| `spritesheet_walk_player.png` | Player walk animation spritesheet (not yet wired) |
| `walk_player.json` | Animation atlas data for walk spritesheet (not yet wired) |
| `sound_walk_player.ogg` | Footstep/walk sound effect |

### Engine

| File | Purpose |
|---|---|
| `lib/phaser.js` | Phaser 3 game engine |

---

## Tileset Reference

### Terrain Tilesets (all 4 seasons)

Each terrain tileset shares the same structure:

| Property | Value |
|---|---|
| Columns | 7 |
| Tile count | 49 |
| Tile size | 70 × 70 px |
| Image size | 512 × 512 px |
| Margin | 0 |
| Spacing | 0 |

**Tile IDs with `collides: true`** (same for all four seasons):
0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 28, 29, 30, 31, 32, 33, 35, 36, 37, 38, 39, 40, 42, 43, 44, 45, 46, 47

**Missing from collides** (non-solid tiles): 6, 13, 20, 27, 34, 41, 48

These form a pattern: every 7th tile (indices 6, 13, 20, 27, 34, 41, 48) is non-solid — these are the rightmost column of each row in the 7-column layout, likely transparent/empty tiles.

**Special tiles:**

| Season | Tile ID | Property | Behavior |
|---|---|---|---|
| Summer | 12 | `isPlatform: true` | One-way platform (pass through from below, land on top) |
| Spring | 12 | `isExit: true` | Level exit trigger |

### Detail Tileset

| Property | Value |
|---|---|
| Name | `detail` |
| Columns | 5 |
| Tile count | 25 |
| Tile size | 70 × 70 px |
| Image size | 350 × 350 px |
| firstgid | 197 |

**Tile IDs with `collides: true`:** 0, 1, 2, 5, 6, 7, 10, 11, 12, 15, 16, 17, 20, 21, 22

These form three 3×3 blocks (rows 0-2, cols 0-2; rows 1-2 col-block at offset 5; etc.). These collision flags are defined in Tiled but the detail layer is not used for collision in the game code.

### Tileset GID Ranges

| Tileset | firstgid | Last GID |
|---|---|---|
| `summer_terrain` | 1 | 49 |
| `fall_terrain` | 50 | 98 |
| `winter_terrain` | 99 | 147 |
| `spring_terrain` | 148 | 196 |
| `detail` | 197 | 221 |

Coin objects use GID 217 (detail tileset, local tile ID 20).

---

## Tiled Map Project Files

| File | Purpose |
|---|---|
| `FourDimensionalDimensioningDimensions.tiled-project` | Tiled project file |
| `FourDimensionalDimensioningDimensions.tiled-session` | Tiled session/state file |

These are for the Tiled editor only and not loaded by the game at runtime.

---

## Layer Visibility Rules

At any given time, only the **active season's** `det` and `fore` layers are visible. All other seasons' layers are hidden. The `back` layers are not yet implemented (they exist in the map but are hidden and have no content rendered).

When switching seasons:
1. Hide all layers of the current season.
2. Disable the current season's collider.
3. Set the new active season.
4. Show all layers of the new season.
5. Enable the new season's collider.

---

## Known Incomplete / Placeholder Features

1. **Player walk animation**: The spritesheet (`spritesheet_walk_player.png`) and atlas (`walk_player.json`) exist but are not loaded or used. The game uses a static image (`tempSprite_walk_player.png`) instead. The commented-out animation configuration specifies: frame prefix `"Symbol 2 instance "`, frame range 10000–10010, frame rate 15 fps, loop infinitely.

2. **Background layers**: The `back_{season}` layers exist in the Tiled map but are not created in the game. The intent was to render them with a dark tint overlay (hex `#b3b3b3`), but this is not yet implemented.

3. **Gravity redundancy**: Gravity is set both in the Phaser game config (`y: 1500`) and again in the scene's `init()` method (`this.physics.world.gravity.y = 1500`). The second call exists because the first was not reliably applying; a re-implementation should set gravity once and verify it takes effect.

4. **No enemy entities**: The game currently has no enemies or hazards beyond falling off-screen.

5. **No score persistence**: Coins are collected and destroyed but there is no score counter, HUD, or persistence across resets.

6. **End screen**: The "Level complete!" text is a temporary overlay. After 3 seconds the game resets rather than advancing to a new level.
