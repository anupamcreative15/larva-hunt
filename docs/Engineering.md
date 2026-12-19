# Technical design and AI architecture

## Runtime

The browser runs an ES2020 IIFE bundled from ES modules. Three.js supplies WebGL 2 rendering. A transparent 2D canvas handles the stylised optical close-up and precise local hit tests. DOM buttons, text and inline SVGs provide the HUD, menus and settings. All three layers share one game instance and one animation loop. No server logic, tracking, model weights, network AI calls or secrets are involved.

| Module | Ownership |
|---|---|
| main.js | Boot, rendering, pointer lock, input routing, resize, transitions, speech and saved preferences |
| game.js | Transition graph, resource accounting, inspection, prevention, resolution, resets |
| player.js | Camera orientation, acceleration, gravity, axis-separated collision, bounding limits, terrace height |
| missions.js | Site descriptions, route hints, proximity, resources and mode filters |
| street.js, mesh.js, world.js | Geometry/material reuse, canvas textures, instanced scenery, walls, dynamic site changes |
| equipment.js | Separate perspective pass for the first-person hand and tools |
| larvae.js, lens.js | Behaviour, aim coordinates, hit geometry, water and impact effects |
| ecology.js | Adult mosquito behaviour, accelerated development, pressure and adaptive director |
| story.js, ui.js, hud.js | Story order, interface, map, hints and diagnostic readout |
| audio.js | Web Audio synthesis, sequencing and separate gain controls |

## State and time

```text
BOOT → LOADING → MAIN_MENU ↔ SETTINGS
                    ↓
                INTRO_STORY → TUTORIAL → PLAYING
                     ↓             ↕        ↕
           menu on replay         INSPECTING
                                      ↕
                            PAUSED ↔ SETTINGS
                              ↓        ↘
                           MAIN_MENU    DEFEAT_STORY (diagnostic only)

TUTORIAL, PLAYING or INSPECTING
        ├─ all required sites secure → VICTORY_STORY ─┐
        └─ guard zero or danger 100 → DEFEAT_STORY ──┤
                                                     ↓
                                                RESULTS
                                            ↙            ↘
                                      MAIN_MENU      TUTORIAL
```

The transition table rejects unsupported edges. Help, inventory, map and review are views of a non-playing state. The journal can be opened without running the simulation. Leaving inspection advances the player to normal play. Every retry rebuilds player, mission, larvae and adult state. The world meshes are reused, including a bounded adult pool, and redrawn from the new run. No new input listeners or loops are registered. Preferences persist independently of the mission.

Simulation delta is capped at 90 ms per frame, subdivided into steps of at most 16 ms. A long stall therefore slows simulation instead of applying a large jump or burst of damage. In the field, time advances exposure, heat, scanner and site clocks. In a lens or remote survey, field threats freeze. Mission time, aiming, recharge and adaptation continue. Pausing, leaving the tab and losing an acquired pointer lock stop play. A resolved game ignores subsequent ticks. Resolution checks completion first, so a simultaneous final prevention and threshold crossing awards victory.

## Controller and rendering

The standing eye is 1.15 m above the ground, crouched eye 0.72 m. WASD is transformed by yaw with normalised diagonals. Velocity interpolates, jump uses gravity and the player has a 0.285 m collision margin. The ground height follows a continuous incline under the stair mesh. Walls, obstacles and boundaries reject movement per axis. A recovery action resets position without granting site credit.

Repeated opaque scenery shares geometry through instanced batches. WebGL shadows are cached until a site changes, the run resets or the display changes. Low disables shadows, Medium caps pixel ratio at one and High allows 1.55. Sustained slow frames reduce internal resolution. The first-person model is drawn after clearing depth to prevent walls from hiding the tool. Object colours and procedural paving and signs require no external texture fetches. Story WebPs and fonts load from the local package. Missing story art falls back to the key illustration and captions. A WebGL failure displays a compatibility message.

## Rule-based AI

**Larvae.** Each has position, heading, seeded phase offset, base speed, swim timer, cool-down and ten tail samples. They alternate swimming with idle or wriggling. A reticle within 0.18 lens radii can cause a short evasion, followed by a cool-down. Near the rim they turn inward. Shots compare the aim point with each head and tail sample, choosing the nearest within 0.077 radii, or 0.103 on Easy. Each click costs one charge. Neither scenery nor adults are valid targets.

**Adult hazards.** Each active site supplies one adult agent. The states are Patrol → Detect → Approach → Exposure → Retreat → Return. Distance, elevation, repellent and local development pressure govern transitions. A player can leave range or use repellent before the exposure attempt. A grace window prevents overlapping hits. Failed pursuit times out. Invalid positions return to the home area. A secured site deactivates its agent. Flight is simplified local steering, without global path planning.

**Accelerated development.** A site simulates a developing cohort alongside any visible hunting targets. Initial stage times are staggered by location. Subsequent egg, larva, pupa and adult phases take 24, 48, 24 and 19 field seconds respectively. These are tuning values. Completed generations increase the local pressure up to a cap. A fresh larval phase can add two new targets if the water was left untreated. The danger meter combines field time, open fraction, average development pressure and a prevention credit. Real development takes days. The simulated time and health meters have no clinical meaning.

**Adaptive director.** Miss streaks, accuracy, unsuccessful reports, low stamina, low protection and time since the last prevention action activate assistance. Three consecutive misses, two failed reports or 55 seconds without prevention are example triggers. A player above 82% accuracy with more than one site complete and recent progress can receive a modest challenge. Multipliers converge gradually. Assist approaches 0.61 for speed and pressure. Challenge tops out at 1.12. Easy always requests assistance. The HUD marks nearby sites and supply stops under assistance. F3 shows states, decisions, counters and the resulting multipliers.

**Context assistant.** H or the radio chooses a hand-authored prompt based on survey type, mistakes, charge, energy and distance. A low-resource player is directed to shade, water or supplies. A remote report requires the radio. This is a deterministic decision tree. Neither assistant nor director uses a trained model.

## Change guide

Add or change a site in missions.js, its art and physical footprint in world.js, then verify the route, map, reporting rule and both mode filters. To alter accessibility defaults edit the preference object in main.js and its controls in ui.js. After every change, run the tests, rebuild dist and test the extracted offline package.
