# Verification and known limitations

## What ran

The code was run on Windows with Node.js 24.24.0, npm 10.9.2 and headless Google Chrome 159.0.8154.59 through Playwright Core 1.51.1 with WebGL via SwiftShader. Static content was checked from the development server and from local files. These are automated tests and visual checks. They are not a school-hardware benchmark or a user study.

| Check | Observed outcome |
|---|---|
| Dependency installation, build and offline export | Pinned dependencies installed. esbuild produced a local bundle and the separate HTML export embedded the code, art, notices and fonts. |
| Node tests | **12 passed, 0 failed.** See the included test source for assertions. |
| Courtyard prototype | Walked to the bucket, clicked three detected larva heads, used the separate prevention action and saw victory before the level expanded. |
| Jury route in the production build | 3/3 secured, seven hits, seven shots, victory story, results, restart, labelled diagnostic defeat, missed-site review and second restart. No unexpected browser errors. |
| Standalone playback with network disabled before navigation | Same three-site route completed from the exported HTML. All displayed story images decoded, both results flows worked and the HUD reset. |
| Full route in an instrumented browser build | 8/8 secured, 27 hits in 35 shots including eight deliberate misses. Route was bucket → rooftop tank → tyre → both park sites → both storage sites → drain. Climbed and descended the terrace using movement and solid-world collision. No browser errors. |
| Real exposure failure | In the instrumented run, waiting in the field exhausted protection after 3m 38s of simulated time. The defeat story, results and fresh retry worked. Danger-only failure was exercised separately in Node. |
| Win, loss and simultaneous thresholds | Repeated updates could not award twice. A final prevention with zero guard won under the completion-first rule. Retry restored charges, agents and progress. |
| Tutorial and story controls | New Game, abbreviated demo, skip, previous, next, replay from Credits and T to skip tips were exercised. |
| Input and interruption | Chrome acquired pointer lock, exit led to pause, and the fallback allowed targeting. Synthetic blur and hidden-document events paused. A paused update left the simulation unchanged. Map, belt, rapid switches and courtyard recovery were exercised. |
| Movement and level integrity | Wall and edge contacts, jumping, crouching, height recovery, no-stamina walking and climbing passed. The full level was traversed, without an exhaustive test of every corner or jump angle. |
| Larval behaviour and supplies | Head and tail hit tests, boundary checks, eight misses, recharge, protected inspection, leaving and returning, repeat interaction, empty water, regrowth and closed-site clock checks passed. |
| Hazard handling | The wrong tool could not resolve the tank or drain. Repeated wrong calls triggered assistance. Repellent forced retreat. Invalid adult positions recovered. |
| Preferences, resize and accessibility | Easy, contrast persistence, reduced motion, Low graphics, help, inventory and resizing to 800×610 were exercised. Medium was used for the recorded demo. Screenshots were reviewed at 960×540 and 1200×720. |
| Failure injection | A deliberately unreadable first panel fell back to the key art and retained its caption. A forced WebGL context failure displayed the compatibility panel and expected renderer error log. The illustration check was repeated on a fresh load, waiting for image decoding after a fixed-delay check was inconclusive. |
| Backup | FFmpeg decoded the full silent H.264 file. 960×540, 1m 43s, 30 fps container with repeated frames. The underlying capture used controlled browser frame steps and held some frames to allow narration. |

## Test method and reproduction

Run `npm ci`, `npm test`, `npm run build` and `npm run offline` from the project root. The prepared files require no dependency installation for play. The optional automated full-route test uses a separate temporary bundle with a clock and observation bridge. To repeat it, install `npm install --no-save --package-lock=false playwright-core@1.51.1` and run `node tests/browser.mjs`. It defaults to Chrome under Program Files on Windows. Set CHROME_PATH for another executable. It prints its temporary evidence folder. The regular game ships without the bridge.

The full-route test advances the actual game clock in small steps, uses movement keys with world colliders and reads target coordinates to deliver precise mouse events. The production demo test instead detects target pixels on the displayed lens and drives browser clicks, with pointer capture denied to exercise fallback. Both are automated. Their reported play times and aiming accuracy should not be interpreted as typical human performance.

The recording was captured before a final rendering optimisation, a small scooter position adjustment and improved proximity guidance. It shows the same mechanics. The defeat segment explicitly uses the diagnostic preview. The protection loss above was tested separately. Selected browser captures and logs are included under evidence.

## Remaining checks for the team

- [ ] Ask first-time players to find the terrace, identify a safe action and explain why the final hit is insufficient. Time both modes without coaching.
- [ ] Check the intended school computer, projector resolution, actual mouse feel, hardware GPU, High quality and other browser engines. Test a long session for performance.
- [ ] Audition sound levels in the room and confirm an English local speech voice is available if narration is desired. Test assistive technologies with users.
- [ ] Confirm real team credits and disclosure rules with the organiser before submission.

## Limits of this edition

Desktop English only. The camera, 3D equipment and world are WebGL. Magnified aquatic action is a 2D lens simulation over a 3D close-up. The stylised hand rig and scenery are procedural. The stories are illustrated panels with transitions and can vary slightly in character details. Residents respond through text, changed props and story art. There is no roaming crowd or fully animated cleanup scene. Street voices are synthetic murmurs. Narration depends on a device-local English voice.

Navigation markers are directional guidance, not full pathfinding. Larger objects have simplified collision volumes, and small decorative foliage is passable. Adult flight uses steering and may intersect scenery. The map is schematic. Low-performance rendering can slow simulated time. Settings persist when allowed, but mission progress is session-only. The backup is silent for live narration. No impact, medical benefit or competition score has been measured.