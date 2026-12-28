# Valley Post

Send a parcel to the lighthouse, tap the sky to summon rain, brush flowers into the grass or drag the lantern to steer its beam. Tap the parcel again to bring it home. Keys opens the keyboard guide. Reset clears the garden and route while keeping your theme.

## Design choices and alternatives

- A tap starts an eased trip with a little swing. Dragging keeps the original grab point for precise control. Drag-only delivery was awkward on phones. Reduced motion skips the travel and growth animations.
- Aiming the lantern and calling clouds directly keeps the controls in the landscape. A separate settings panel would take room away from the scene.
- The visitor’s system theme sets the initial palette. An explicit choice persists locally. A clock-based theme would ignore a visitor’s preference. The print includes the current sky and beam.
- An original line about taking the long way home and two overlapping photographs sit under the print controls. They replace the standalone tribute and navigation link. Each enlarged photograph links to its source and license. The Death Stranding image is a Director’s Cut gameplay screenshot from Steam.
- The song link opens Low Roar’s official music video on YouTube. The previous file picker required visitors to supply a recording.

## Development

Run `npm ci && npm run build` after changing valley.js or fallback.js. Serve the root with `python3 -m http.server 8722 --bind 127.0.0.1`. After changes to the static scenery, regenerate hills.webp with `python3 tests/bake.py http://127.0.0.1:8722/` in light mode. The fallback draws movable objects on a 2D canvas.

Run tests/world.py and tests/no_gpu.py with Python Playwright, Chrome and the site URL as the first argument. They exercise normal and reduced motion, touch gestures, keyboard input, print export, theme persistence and the gameplay screenshot and official music video link.

## Rendering measurement

Instead of redrawing all trees and hills on every pointer event, the renderer caches a lit background during motion and updates moving objects once per animation frame. Lighting changes, exports and the end of motion restore full geometry and shadows.

Run `python3 tests/drag.py http://127.0.0.1:8722/` with Chrome and WebGL. The script counts triangles submitted by WebGL draw calls over 120 synthetic cloud moves in 30 animation frames, including the initial cache fill and excluding the subsequent rain. At 1440 × 950, commit 67c06a9 submitted 17,667,840 triangles and the revised renderer submitted 378,928. This measures geometry workload only. A separate local single-move-per-frame trial measured about 33 ms between frames in both builds. Device performance and input latency can vary.
