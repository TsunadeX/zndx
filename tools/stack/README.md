# "My Stack" page (stack.html)

- `stack-3d.src.js` – Three.js scene: warp fly-in, category orbits around a wireframe core, focus wall, hover/tap labels, drag to spin
- `icons.mjs` – pulls the logos named by `data-icon="<simple-icons slug>"` in stack.html into `assets/js/stack-icons.js`
- `build.sh` – bundles both (needs Node 22+)
- `assets/js/stack.js` – page script: 2D cards, filter chips, lazy-loads the 3D bundle only if WebGL works

Skills live only in stack.html (`.stk-card` items). Skills without a logo get a monogram (`data-mono` optional).
Without WebGL or with `prefers-reduced-motion` the page still works: the 2D grid is the full content.
After a rebuild, bump the `?v=` on the asset links in stack.html.
