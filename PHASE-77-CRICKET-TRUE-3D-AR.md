# Functivo Cricket 3D — Phase 77

## What changed

The old 2D Canvas stadium/player renderer has been removed from `CricketPowerplayGame.tsx`. The match view now mounts `Cricket3DScene.tsx`, a real WebGL scene built with Three.js r160.

- Perspective 3D camera, pointer/touch orbit and wheel zoom.
- Procedural 3D stadium bowl, pitch, crease markings, wickets, floodlights, scoreboard and an instanced crowd.
- 3D batting player, non-striker, bowler and eleven fielders; team colours, kit pattern and selected player variant are applied to the match meshes.
- Animated bowling run-up, batter swing, bowler arms/legs and fielder movement.
- Ball motion uses velocity, gravity, pitch bounce, lateral movement/swing, rolling drag and rebound.
- Batting is not awarded by button press alone. The ball must enter the moving 3D bat-blade collider during the swing window. Contact timing, shot type, aim and power change the launch velocity.
- Stump collision, boundary checks, ground/air boundary outcomes, fielder interception and catches feed the existing match/progression flow.
- Bowling mode lets the user choose delivery, line, length and power; the batting opponent swings against the delivery according to difficulty.
- Arabic and the other 11 app locales now cover the 3D loading/error/camera/pause labels.
- Scene textures, materials and geometries are disposed when the match view unmounts; mobile pixel ratio and shadow-map resolution are reduced to improve device performance.

## Controls

### Batting

- Select the shot (defend, drive, pull, sweep or loft), aim (leg, straight or off) and power before delivery.
- Press the Bat button or `Space` / `Enter` as the ball reaches the bat. The collision must occur during the moving swing; an early or late swing can miss.
- `A` / Left = leg side; `W` / Up = straight; `D` / Right = off side; `1`–`5` select shot.
- Drag on the 3D scene to orbit the camera; use the mouse wheel to zoom.

### Bowling

- Select a delivery (fast, inswing, outswing, spin, yorker or bouncer), line, length and power.
- Press Bowl or `Space` / `Enter` to release the delivery. The opponent attempts a shot according to difficulty.

## Runtime dependency

Three.js r160 is pinned and loaded by the browser from cdnjs (`https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js`). This avoids changing the existing npm lockfile in this source-only environment. The visitor's browser therefore needs internet access to cdnjs and WebGL support. If the CDN is blocked, the match view shows a clear engine-load error and can retry after a reload.

## Important scope limits — do not describe as finished AAA/Unity-level production

- The 3D people are original procedural meshes with articulated body-part groups and game animations, not photorealistic rigged GLB/FBX assets or motion-captured athletes. The existing high-resolution player pictures remain in the player-selection/lobby UI; they are not 4K textures mapped onto the 3D characters.
- Ball/bat/ground/wicket/fielding calculations are custom gameplay physics, not a full rigid-body physics solver such as Rapier or PhysX. They are interactive and deterministic from contact/timing inputs, but are not a scientific simulation of every cricket rule or collision.
- The opponent and fielders are locally simulated AI. This phase does not add live human-vs-human matchmaking, WebSocket authority, server-side anti-cheat or live tournament brackets. Existing site progression, score submission and share controls remain in place.
- The current short match experience is a browser arcade mode, not a complete licensed international cricket simulation with all official player likenesses, stadium rights, full innings/substitutions and umpire rules.

## Validation in this source environment

- `npm test`: 401 tests passed.
- Focused cricket physics/game tests: 13 passed.
- `scripts/check-i18n.mjs`: all 12 locale files passed the key/empty-text/placeholder checks.
- Focused TypeScript checks passed for the new Three.js scene and the modified cricket parent component using temporary React/framework type shims.
- A full `next build` and browser-render/WebGL smoke test were not run here because the project dependencies are not installed in this environment and external package downloads are unavailable. Run `npm ci`, `npm run typecheck`, and `npm run build` in the deployment/build environment before publishing.
