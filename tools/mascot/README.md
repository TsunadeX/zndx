# "More soon." mascot

Original creature (own design, no external models): procedural Three.js geometry.

- `mascot-3d.src.js` – scene source (creature, laptop, typing, rotation, wireframe/code-rain sweep)
- `build.sh` – bundles it with Three.js into `assets/js/mascot-3d.js` (needs Node)
- `assets/js/mascot.js` – tiny loader on the page; loads the bundle only when the block is near the viewport

Performance: pixel ratio capped (1.5 phone / 1.75 desktop), render loop stops off-screen and in background tabs,
`prefers-reduced-motion` shows one still frame. After a rebuild, bump the `?v=` on the script tags in index.html.
