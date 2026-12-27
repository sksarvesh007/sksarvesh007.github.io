# Valley Post

The homepage uses Three.js for a small postal route. The scene is built from geometry and responds to pointer, touch and keyboard input. There is no autoplay or music. The original photo of Ryan Karazija is credited next to the image and links to Stefan Flöper's Wikimedia Commons page under CC BY-SA 4.0.

Run `npm ci && npm run build` after changing valley.js or fallback.js. Serve the root with `python3 -m http.server 8722 --bind 127.0.0.1`. After static geometry changes, regenerate hills.webp using `python3 tests/bake.py http://127.0.0.1:8722/`. It is a render of the same geometry for browsers without WebGL. The fallback draws movable objects on a 2D canvas. Tests require Chrome and Python Playwright.

## Decisions

- One continuous landscape replaces separate tribute tabs. Dragging a parcel along a cable connects the walk through a landscape to the Low Roar postcard.
- Direct manipulation replaces settings panels. Keyboard commands offer equivalent actions.
- The mountain print is generated from the visitor's scene at export. A stored screenshot would lose their changes.
- The real concert photograph and interview keep the tribute grounded in the artist's own work. The experience stays silent.
