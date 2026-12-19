## Updated controls

Choose Guided start or Explore on my own. T skips the guide. Press / for Help, X to track, F to fire, Z to zoom. Configure bindings in Controls. Continue restores a campaign outside the lens. Jury Demo is separate. The earlier video and documentation describe the original UI. The update passed 17 tests and Chrome checks for keyboard-only victory, retry, save restoration and all eight sites.

# Larva Hunt
**Small hero. Big mission.** An English desktop WebGL game for Grades 9–12, National Humain AI Hackathon 2026. The project follows SDG 3, Good Health and Well-being.

## Play offline

For the single-file edition, open **Larva-Hunt.html** directly. For the deployable edition, extract the whole ZIP and open **dist/index.html** in current Chrome or Edge on a computer with WebGL 2. Keep the JS, CSS, fonts and art next to it. The game does not need an internet connection, account, API key or local server. Use full screen for a projector. Sound begins with an interaction.

Choose **New Game** for eight sites across six zones. **Jury Demo** uses the bucket, tyre and drain. Both include endings, a review map and a fresh retry. How to Play and Credits offer story replay. Settings are local to the browser when storage is available. Campaigns save locally.

1. Walk towards the orange bucket with W. Stop when the prompt changes to **E Inspect**.
2. Press E, then 1. Move the mouse and click on individual wrigglers. Hold right click for a closer view. Press R in the lens if the Pulse runs out.
3. When the water is clear, press E to finish prevention with an adult. Walk around the bucket and follow the gold marker.
4. At a large tank or the drain, press E at a distance, select 5 and click to call for help.
5. Press M for the neighbourhood map. Use H for a hint, I for the utility belt, Q to leave a survey, and P or Escape for pause. The pause menu can return you to the courtyard.

| Input | Action |
|---|---|
| WASD, Shift, Space, C or Ctrl | Move, sprint, jump, crouch |
| Mouse or arrow keys | Look and aim. If capture is blocked, drag to look and point in the lens |
| Left click, right hold | Use, zoom |
| E, Q, R | Inspect or finish, leave, recharge or resupply |
| 1, 2, 3, 4, 5 | Pulse, scanner, adult-guided repellent, water, radio |
| H, M, I, T | Hint, map, inventory, skip tutorial tips |
| Escape or P, F3 | Pause, rule-based AI diagnostics |
| Tab, Shift+Tab, Enter | Navigate menus and activate controls |

Stay clear of hazards. The game compresses mosquito development from days into minutes. Its meters and Pulse are fictional. No chemicals are used. The health notes and references are in [Research and credits](docs/Credits.md).

## Build or deploy

Use Node.js 22 or newer with npm. From this directory, run the following commands. A fresh install needs access to the npm registry. The prepared dist folder works without that install.

```sh
npm ci
npm test
npm run dev
```

Open http://127.0.0.1:5173 and stop the server with Ctrl+C. The dev server watches JavaScript. Restart it after changing public assets. To regenerate the standalone file use `npm run offline`. To produce a static release run `npm run build`. Publish just the **contents of dist** to a static host. Paths are relative. If files have been removed from public, use a fresh output directory before building. No backend or environment variables are required.

If files are blocked by a school policy, serve dist using a standard static server. Use a current desktop browser with hardware acceleration enabled. Under Settings try Low graphics on slower devices. A mouse is recommended.

## Project map

- `public/` contains the original HTML shell, styles, fonts, licences and WebP art.
- `src/` contains the game modules. `build.js` bundles them and Three.js into a local script.
- `tests/` contains Node tests. `dist/` is the ready-to-play copy.
- [Game design, character sheets and story](docs/Design.md)
- [Technical design, state diagram and AI](docs/Engineering.md)
- [Testing and limitations](docs/Testing.md)
- [Research, team, tools and attribution](docs/Credits.md)
- [Presentation outline and demo](docs/Jury.md)