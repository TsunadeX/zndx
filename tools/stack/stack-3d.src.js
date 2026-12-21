/* RAR86G "My Stack" — 3D skill tiles (procedural Three.js, no external models).
   - warp intro: tiles fly in from deep space with streak trails while the starfield slows down
   - orbit: every category gets its own tilted orbit around a wireframe core
   - focus: picking a category pulls its tiles into a wall in front, the rest drifts back
   - hover/tap: tile turns to the camera, scales up, switches to the brand colour, label follows
   - drag sideways (mouse or touch) spins the orbits; vertical touch scroll keeps working
   Build: tools/stack/build.sh -> assets/js/stack-3d.js (IIFE, three bundled + tree-shaken) */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector2, Vector3, Euler, Quaternion, Color, Fog, Shape,
  ExtrudeGeometry, EdgesGeometry, IcosahedronGeometry, OctahedronGeometry, RingGeometry, TorusGeometry, BufferGeometry, Float32BufferAttribute,
  MeshBasicMaterial, MeshStandardMaterial, LineBasicMaterial, LineSegments, CanvasTexture, SRGBColorSpace,
  HemisphereLight, PointLight, AdditiveBlending, DoubleSide, Raycaster
} from 'three';

const TS = 1.28; // tile size
const C = { sumi: 0x0e0e0e, washi: 0xf2efe8, red: 0xc8221b, signal: 0xff4a3d, stone: 0x6b6862, void: 0x030303 };
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 4);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (k, dt) => 1 - Math.exp(-k * dt);

/* ------------------------------------------------------------------ tile face textures */
const TEX = 256;
function faceCanvas(skill, idx, colored) {
  const c = document.createElement('canvas'); c.width = c.height = TEX;
  const g = c.getContext('2d');
  // texture spans the plate's bounding square; the cut corner (top right) is simply not shown
  const grd = g.createLinearGradient(0, 0, TEX, TEX);
  grd.addColorStop(0, colored ? '#1b1a19' : '#141414'); grd.addColorStop(1, '#070707');
  g.fillStyle = grd; g.fillRect(0, 0, TEX, TEX);
  // scanlines
  g.fillStyle = 'rgba(242,239,232,.025)';
  for (let y = 0; y < TEX; y += 4) g.fillRect(0, y, TEX, 1);
  // frame ticks
  g.strokeStyle = colored ? 'rgba(255,74,61,.9)' : 'rgba(242,239,232,.18)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(14, 44); g.lineTo(14, 14); g.lineTo(44, 14); g.moveTo(14, TEX - 44); g.lineTo(14, TEX - 14); g.lineTo(44, TEX - 14);
  g.moveTo(TEX - 44, TEX - 14); g.lineTo(TEX - 14, TEX - 14); g.lineTo(TEX - 14, TEX - 44); g.stroke();
  // index
  g.font = '500 17px "JetBrains Mono", monospace'; g.textBaseline = 'top';
  g.fillStyle = colored ? '#FF4A3D' : 'rgba(242,239,232,.45)';
  g.fillText(String(idx + 1).padStart(2, '0'), 26, 24);
  // icon or monogram
  const icon = skill.icon;
  const lum = h => { const n = parseInt(h, 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
  // brand colour on hover; brands that are too dark on black use the signal red
  const fg = colored && icon && icon.hex ? (lum(icon.hex) > 0.22 ? '#' + icon.hex : '#FF4A3D') : '#F2EFE8';
  if (icon && icon.path) {
    const s = 112 / 24;
    g.save(); g.translate(TEX / 2 - 56, 50); g.scale(s, s);
    g.fillStyle = fg;
    // very dark brand colours vanish on black: outline glow keeps them visible
    g.fill(new Path2D(icon.path)); g.restore();
  } else {
    const mono = skill.mono || skill.name.replace(/[^A-Za-z0-9#+]/g, '').slice(0, 2).toUpperCase();
    g.fillStyle = colored ? '#FF4A3D' : '#F2EFE8';
    g.font = '700 ' + (mono.length > 2 ? 64 : 88) + 'px "Chakra Petch", system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(mono, TEX / 2, 112);
    g.textAlign = 'left';
  }
  // name
  let fs = 26; const name = skill.name.toUpperCase();
  g.font = `500 ${fs}px "JetBrains Mono", monospace`;
  while (g.measureText(name).width > TEX - 40 && fs > 12) { fs--; g.font = `500 ${fs}px "JetBrains Mono", monospace`; }
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillStyle = colored ? '#F2EFE8' : 'rgba(242,239,232,.82)';
  g.fillText(name, TEX / 2, TEX - 34);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  // ExtrudeGeometry UVs equal shape coords (-0.5..0.5) -> shift into 0..1
  t.offset.set(0.5, 0.5);
  return t;
}

/* angular plate: square with a 45° cut top-right corner (brand card cut) */
function plateGeometry() {
  const s = 0.5, cut = 0.17, sh = new Shape();
  sh.moveTo(-s, -s); sh.lineTo(s, -s); sh.lineTo(s, s - cut); sh.lineTo(s - cut, s); sh.lineTo(-s, s); sh.lineTo(-s, -s);
  const geo = new ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false });
  geo.translate(0, 0, -0.035);
  return geo;
}

/* ------------------------------------------------------------------ scene */
function init(stage, skills, opts = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => stage.clientWidth < 760;
  const cats = [...new Set(skills.map(s => s.cat))];
  // many skills: smaller tiles in orbit (the focus wall keeps full size)
  const OS = clamp(Math.sqrt(28 / Math.max(1, skills.length)), 0.74, 1);

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small() ? 1.5 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(C.void, 0);
  stage.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.fog = new Fog(C.void, 14, 60);
  const cam = new PerspectiveCamera(40, 1, 0.1, 200);
  scene.add(new HemisphereLight(0x9a948a, 0x050505, 1.1));
  const coreLight = new PointLight(C.signal, 30, 20, 1.6); scene.add(coreLight);

  /* --- core: wireframe icosahedron + dark inner + rings + shockwave */
  const core = new Group(); scene.add(core);
  const icoGeo = new IcosahedronGeometry(1.35, 1);
  const coreWire = new LineSegments(new EdgesGeometry(icoGeo), new LineBasicMaterial({ color: C.signal, transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false }));
  const coreSolid = new Mesh(new IcosahedronGeometry(1.25, 1), new MeshStandardMaterial({ color: 0x111010, roughness: 0.6, metalness: 0.2, flatShading: true }));
  const coreInner = new LineSegments(new EdgesGeometry(new OctahedronGeometry(0.62, 0)), new LineBasicMaterial({ color: C.washi, transparent: true, opacity: 0.7 }));
  core.add(coreSolid, coreWire, coreInner);
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const r = new Mesh(new TorusGeometry(1.9 + i * 0.32, 0.008, 4, 96), new MeshBasicMaterial({ color: i === 1 ? C.signal : C.washi, transparent: true, opacity: i === 1 ? 0.7 : 0.25 }));
    r.rotation.set(Math.PI / 2 + (i - 1) * 0.5, (i - 1) * 0.3, 0); core.add(r); rings.push(r);
  }
  const wave = new Mesh(new RingGeometry(0.993, 1, 128), new MeshBasicMaterial({ color: C.signal, transparent: true, opacity: 0, side: DoubleSide, blending: AdditiveBlending, depthWrite: false }));
  wave.rotation.x = -Math.PI / 2 + 0.35; scene.add(wave);

  /* --- warp starfield: line segments that stretch with speed */
  const NS = small() ? 380 : 900;
  const stars = new Float32Array(NS * 6), sd = [];
  for (let i = 0; i < NS; i++) {
    const a = Math.random() * Math.PI * 2, r = 4 + Math.pow(Math.random(), 0.6) * 40;
    sd.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: -120 + Math.random() * 130 });
  }
  const starGeo = new BufferGeometry(); starGeo.setAttribute('position', new Float32BufferAttribute(stars, 3));
  const starMat = new LineBasicMaterial({ color: C.washi, transparent: true, opacity: 0.55, depthWrite: false, fog: false });
  const starLines = new LineSegments(starGeo, starMat); scene.add(starLines);

  /* --- tiles */
  const geo = plateGeometry();
  const edgeGeo = new EdgesGeometry(geo);
  const sideMat = new MeshStandardMaterial({ color: 0x1a1717, roughness: 0.5, metalness: 0.4, emissive: C.red, emissiveIntensity: 0.25, transparent: true });
  const tiles = skills.map((s, i) => {
    const plain = faceCanvas(s, i, false); // hover texture is drawn on first hover
    const face = new MeshBasicMaterial({ map: plain, transparent: true });
    const side = sideMat.clone();
    const mesh = new Mesh(geo, [face, side]);
    const edge = new LineSegments(edgeGeo, new LineBasicMaterial({ color: C.signal, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false }));
    const g = new Group(); g.add(mesh, edge); scene.add(g);
    mesh.userData.i = i;
    // streak trail (fly-in): 2 points
    const tg = new BufferGeometry(); tg.setAttribute('position', new Float32BufferAttribute(new Float32Array(6), 3));
    const trail = new LineSegments(tg, new LineBasicMaterial({ color: C.signal, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false }));
    scene.add(trail);
    const ci = cats.indexOf(s.cat);
    const start = new Vector3((Math.random() - 0.5) * 70, (Math.random() - 0.5) * 40, -90 - Math.random() * 60);
    return {
      s, i, ci, g, mesh, edge, face, side, plain, lit: null, trail,
      start, pos: start.clone(), prev: start.clone(), target: new Vector3(),
      delay: 0.35 + i * (1.6 / Math.max(1, skills.length)) + Math.random() * 0.25, flyDur: 1.5 + Math.random() * 0.5,
      spin: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 2) * Math.PI,
      scale: 0, wob: Math.random() * 10, flash: 0, hov: 0, dim: 1
    };
  });
  const meshes = tiles.map(t => t.mesh);

  /* --- orbits: one per category */
  // small categories on the inner orbits, big ones outside; spacing shrinks when there are many
  const counts = cats.map((c, k) => tiles.filter(t => t.ci === k).length);
  const rank = counts.map((n, k) => k).sort((a, b) => counts[a] - counts[b] || a - b);
  const step = cats.length > 4 ? 6.4 / (cats.length - 1) : 1.25;
  const orbits = cats.map((c, k) => {
    const n = counts[k], ri = rank.indexOf(k);
    return {
      r: Math.max(3.3 + ri * step, (n * 1.45 * TS * OS) / (Math.PI * 2)), n,
      tilt: new Euler((k % 2 ? -1 : 1) * (0.28 + k * 0.1), 0, (k % 2 ? 1 : -1) * (0.18 + k * 0.07)),
      speed: (k % 2 ? -1 : 1) * (0.16 - k * 0.018), phase: k * 1.3
    };
  });
  tiles.forEach(t => { t.slot = tiles.filter(o => o.ci === t.ci && o.i < t.i).length; });

  /* --- state */
  let tall = 1, W = 1, H = 1, t = 0, spinVel = 0, spinAng = 0, focus = null, hovered = null, introDone = reduce;
  let warp = reduce ? 0 : 1;

  const mouse = new Vector2(0, 0), mTarget = new Vector2(0, 0), ndc = new Vector2(9, 9);
  const ray = new Raycaster();
  const v = new Vector3(), q = new Quaternion(), camPos = new Vector3();
  const label = document.createElement('div'); label.className = 'stk3d__label'; label.setAttribute('aria-hidden', 'true');
  label.innerHTML = '<b></b><small></small>'; stage.appendChild(label);
  const lb = label.querySelector('b'), ls = label.querySelector('small');

  function resize() {
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    // fit the widest orbit: phones look from further away
    const R = orbits.length ? Math.max(...orbits.map(o => o.r)) + 1 : 5;
    const fitW = R / Math.tan((cam.fov * Math.PI / 180) / 2) / cam.aspect;
    const wide = W > 900;
    // phones: orbits are stretched vertically (see orbitPos) and may overflow the sides a little
    tall = cam.aspect < 0.85 ? 1.5 : 1;
    cam.userData.z = clamp(wide ? Math.max(fitW * 0.8, R * 2.3) : Math.max(fitW * (tall > 1 ? 0.74 : 0.9), R * 2.2), 12, 34);
    // desktop: push the scene right so the headline on the left stays clear; phones: a bit lower
    if (wide) cam.setViewOffset(W, H, -W * 0.13, 0, W, H); else cam.setViewOffset(W, H, 0, -H * 0.05, W, H);
    cam.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  function orbitPos(tile, out) {
    const o = orbits[tile.ci];
    const a = o.phase + (tile.slot / o.n) * Math.PI * 2 + t * o.speed + spinAng;
    out.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r).applyEuler(o.tilt);
    out.y *= tall;
    out.y += Math.sin(t * 0.8 + tile.wob) * 0.12;
    return out;
  }
  function wallPos(tile, out) {
    const list = tiles.filter(o => o.ci === tile.ci);
    const n = list.length, j = list.indexOf(tile);
    const aspect = W / H;
    const cols = Math.max(1, Math.min(n, Math.round(Math.sqrt(n * Math.max(0.6, aspect) * 1.2))));
    const rows = Math.ceil(n / cols);
    const gap = 1.32 * TS * 1.08, cx = j % cols, cy = Math.floor(j / cols);
    const inRow = cy === rows - 1 ? n - cy * cols : cols;
    out.set((cx - (inRow - 1) / 2) * gap, ((rows - 1) / 2 - cy) * gap + (small() ? 0.6 : 0.2), 4.2);
    out.y += Math.sin(t * 1.1 + tile.wob) * 0.05;
    return out;
  }

  /* --- input */
  const el = renderer.domElement;
  let drag = null;
  let ptr = '';
  el.addEventListener('pointermove', e => {
    ptr = e.pointerType;
    const r = el.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    mTarget.copy(ndc);
    if (drag) {
      const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx) + Math.abs(e.clientY - drag.y0) * 0.2;
      spinVel = dx * 0.004; spinAng += dx * 0.004;
    }
  });
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y0: e.clientY, moved: 0, type: e.pointerType }; });
  el.addEventListener('pointerleave', () => { if (!drag || drag.type === 'mouse') ndc.set(9, 9); mTarget.set(0, 0); });
  addEventListener('pointerup', e => {
    if (!drag) return;
    const tap = drag.moved < 8 && e.target === el;
    const type = drag.type; drag = null;
    if (!tap) return;
    const r = el.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const hit = pick();
    if (hit) {
      const cat = hit.s.cat;
      if (type !== 'mouse' && hovered !== hit) { setHover(hit); return; } // first tap on touch = show label
      setFocus(focus === cat && type === 'mouse' ? null : cat, true);
    } else { setFocus(null, true); setHover(null); }
  });
  addEventListener('pointercancel', () => { drag = null; });

  function pick() {
    if (ndc.x > 2) return null;
    ray.setFromCamera(ndc, cam);
    const hits = ray.intersectObjects(meshes, false);
    for (const h of hits) { const tile = tiles[h.object.userData.i]; if (tile.scale > 0.6 && tile.dim > 0.5) return tile; }
    return null;
  }
  function setHover(tile) {
    if (hovered === tile) return;
    if (hovered) { hovered.face.map = hovered.plain; hovered.face.needsUpdate = true; }
    hovered = tile;
    if (tile) {
      if (!tile.lit) tile.lit = faceCanvas(tile.s, tile.i, true);
      tile.face.map = tile.lit; tile.face.needsUpdate = true;
      lb.textContent = tile.s.name; ls.textContent = tile.s.cat + (tile.s.note ? ' · ' + tile.s.note : '');
      label.classList.add('on');
      el.style.cursor = 'pointer';
    } else { label.classList.remove('on'); el.style.cursor = ''; }
    stage.dispatchEvent(new CustomEvent('stack:hover', { detail: tile ? { name: tile.s.name, cat: tile.s.cat } : null }));
  }
  function setFocus(cat, fromScene) {
    if (cat && !cats.includes(cat)) cat = null;
    if (focus === cat) return;
    focus = cat;
    shock(0.6);
    if (fromScene) stage.dispatchEvent(new CustomEvent('stack:select', { detail: { cat } }));
  }

  /* --- shockwave from the core: tiles flash when it passes them */
  let waveT = -10, nextWave = 4.5;
  function shock(strength = 1) { waveT = t; wave.userData.s = strength; }

  /* ------------------------------------------------------------------ frame */
  function frame(dt) {
    t += dt;
    // warp slows down during the intro
    warp = reduce ? 0 : Math.max(0.02, 1 - clamp((t - 0.6) / 2.6, 0, 1)) ;
    if (!introDone && t > tiles.reduce((m, x) => Math.max(m, x.delay + x.flyDur), 0)) introDone = true;

    // camera parallax + intro dolly
    mouse.lerp(mTarget, damp(3, dt));
    const zBase = cam.userData.z;
    const dolly = reduce ? 0 : (1 - easeOut(clamp(t / 3.2, 0, 1))) * 10;
    camPos.set(mouse.x * 1.6, 0.9 + mouse.y * 1.0, zBase + dolly);
    cam.position.lerp(camPos, t < 0.05 ? 1 : damp(4, dt));
    cam.lookAt(0, focus ? 0.6 : 0, 0);

    // drag inertia
    if (!drag) { spinAng += spinVel; spinVel *= Math.pow(0.04, dt); }

    // stars
    const sp = (reduce ? 0 : 2) + warp * 120;
    const len = 0.15 + warp * 7;
    const pa = starGeo.attributes.position.array;
    for (let i = 0; i < NS; i++) {
      const s = sd[i]; s.z += sp * dt; if (s.z > 12) s.z -= 132;
      const k = i * 6; pa[k] = s.x; pa[k + 1] = s.y; pa[k + 2] = s.z; pa[k + 3] = s.x; pa[k + 4] = s.y; pa[k + 5] = s.z - len;
    }
    starGeo.attributes.position.needsUpdate = true;
    starMat.opacity = 0.35 + warp * 0.35;

    // core
    const ct = reduce ? 0 : t;
    core.rotation.set(ct * 0.12, ct * 0.21, 0);
    coreInner.rotation.set(-ct * 0.5, ct * 0.7, 0);
    rings.forEach((r, i) => { r.rotation.z = ct * (0.2 + i * 0.12) * (i % 2 ? -1 : 1); });
    const coreS = (introDone || reduce ? 1 : easeOut(clamp((t - 0.2) / 1.4, 0, 1))) * (focus ? 0.7 : 1);
    core.scale.lerp(v.setScalar(coreS), damp(5, dt));
    coreLight.intensity = 22 + Math.sin(t * 2.2) * 6;

    // shockwave
    if (!reduce && introDone && t > nextWave) { shock(1); nextWave = t + 5 + Math.random() * 3; }
    const wa = t - waveT, wr = 1.4 + wa * 9;
    wave.scale.setScalar(wr);
    wave.material.opacity = wa < 1.1 ? Math.pow(1 - wa / 1.1, 2) * 0.5 * (wave.userData.s || 1) : 0;

    // hover
    if (ptr === 'mouse' && !drag) setHover(pick());

    // tiles
    for (const tile of tiles) {
      const focused = !focus || tile.s.cat === focus;
      if (focus && focused) wallPos(tile, tile.target); else orbitPos(tile, tile.target);
      if (focus && !focused) tile.target.multiplyScalar(1.25).add(v.set(0, 0, -3.5));
      tile.dim += ((focused ? 1 : 0.18) - tile.dim) * damp(5, dt);

      const local = t - tile.delay;
      let spin = 0;
      tile.prev.copy(tile.pos);
      if (!introDone && !reduce && local < tile.flyDur) {
        const u = clamp(local / tile.flyDur, 0, 1), e = ease(u);
        tile.pos.lerpVectors(tile.start, tile.target, e);
        tile.scale = local < 0 ? 0 : 0.2 + 0.8 * e;
        spin = (1 - e) * tile.spin;
        const tr = tile.trail.geometry.attributes.position.array;
        const dir = v.subVectors(tile.pos, tile.start).normalize();
        tr[0] = tile.pos.x; tr[1] = tile.pos.y; tr[2] = tile.pos.z;
        const L = (1 - e) * 9 * (local > 0 ? 1 : 0);
        tr[3] = tile.pos.x - dir.x * L; tr[4] = tile.pos.y - dir.y * L; tr[5] = tile.pos.z - dir.z * L;
        tile.trail.geometry.attributes.position.needsUpdate = true;
        tile.trail.material.opacity = local > 0 ? (1 - e) * 0.9 : 0;
        if (u >= 1) tile.flash = 1;
      } else {
        tile.pos.lerp(tile.target, damp(focus ? 4.2 + (tile.i % 5) * 0.4 : 3.2, dt));
        tile.scale += (1 - tile.scale) * damp(6, dt);
        if (tile.trail.material.opacity > 0) tile.trail.material.opacity = Math.max(0, tile.trail.material.opacity - dt * 3);
      }

      // shockwave flash when the ring passes the tile
      const d = Math.hypot(tile.pos.x, tile.pos.y * 0.6, tile.pos.z);
      if (wa < 1.4 && Math.abs(d - wr) < 0.5) tile.flash = Math.max(tile.flash, 0.9 * (wave.userData.s || 1));
      tile.flash = Math.max(0, tile.flash - dt * 1.8);

      const isH = hovered === tile;
      tile.hov += ((isH ? 1 : 0) - tile.hov) * damp(10, dt);

      tile.g.position.copy(tile.pos);
      // face the camera, with a slight idle wobble; hovered tiles square up
      tile.g.lookAt(cam.position);
      const wobA = (1 - tile.hov) * (reduce ? 0 : 1);
      tile.g.rotateY(spin + Math.sin(t * 0.9 + tile.wob) * 0.28 * wobA);
      tile.g.rotateX(Math.cos(t * 0.7 + tile.wob) * 0.14 * wobA);
      const sc = tile.scale * TS * (focus && focused ? 1.05 : 0.92 * OS) * (1 + tile.hov * 0.32) * (focus && !focused ? 0.7 : 1);
      tile.g.scale.setScalar(Math.max(0.0001, sc));

      const op = clamp(tile.dim, 0, 1) * (tile.scale > 0.01 ? 1 : 0);
      tile.face.opacity = op; tile.side.opacity = op;
      tile.side.emissiveIntensity = 0.25 + tile.flash * 1.4 + tile.hov * 1.2;
      tile.edge.material.opacity = (0.3 + tile.flash * 0.7 + tile.hov * 0.65) * op;
      tile.edge.material.color.setHex(isH ? C.washi : C.signal);
    }

    // label follows the hovered tile
    // in the wall every tile already shows its name: label only in orbit mode
    label.classList.toggle('on', !!hovered && !focus);
    if (hovered) {
      v.copy(hovered.pos); v.y += 0.85 * hovered.g.scale.x; v.project(cam);
      label.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px)`;
    }
    renderer.render(scene, cam);
  }

  /* --- loop: only while visible and tab active */
  let raf = 0, last = 0, visible = false;
  const loop = now => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    frame(dt);
  };
  const run = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? run() : stop(); }).observe(stage);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : run());

  stage.classList.add('stk3d--on');
  frame(0.016);

  return {
    focus: cat => setFocus(cat || null, false),
    /* test hooks: jump the clock without running the loop */
    step: (sec, fps = 30) => { for (let i = 0; i < sec * fps; i++) frame(1 / fps); },
    hoverAt: (x, y) => { ndc.set(x, y); setHover(pick()); },
    hoverTile: i => { setHover(tiles[i]); },
    pause: stop
  };
}

window.RAR86GStack = { init };
