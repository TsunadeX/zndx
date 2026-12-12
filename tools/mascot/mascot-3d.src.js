/* RAR86G "More soon." mascot — original creature ("Gremlin 86"), procedural Three.js.
   Build: see tools/mascot/README.md  ->  assets/js/mascot-3d.js (IIFE, three bundled + tree-shaken) */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Plane, Vector3, Color,
  SphereGeometry, ConeGeometry, CapsuleGeometry, BoxGeometry, PlaneGeometry, CylinderGeometry, RingGeometry, CircleGeometry, BufferGeometry, Float32BufferAttribute,
  MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, RepeatWrapping,
  HemisphereLight, DirectionalLight, PointLight, AdditiveBlending, DoubleSide
} from 'three';

const C = { body: 0x1d1b1a, body2: 0x2a2725, red: 0xc8221b, signal: 0xff4a3d, washi: 0xf2efe8, void: 0x030303 };

function init(stage) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = Math.min(innerWidth, innerHeight) < 700;
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: (devicePixelRatio || 1) < 2, alpha: true, powerPreference: 'low-power' });
  } catch (e) { stage.classList.add('mascot--off'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.localClippingEnabled = true;
  renderer.setClearColor(0x000000, 0);
  stage.appendChild(renderer.domElement);

  const scene = new Scene();
  const cam = new PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 2.25, 5.6);
  cam.lookAt(0, 0.9, 0);

  scene.add(new HemisphereLight(0x8a8580, 0x0a0505, 0.9));
  const key = new DirectionalLight(0xfff4ea, 1.7); key.position.set(2.5, 4, 3.5); scene.add(key);
  const rim = new DirectionalLight(C.signal, 2.4); rim.position.set(-3, 2.5, -3.5); scene.add(rim);

  /* ---------- clipping for the wireframe sweep (world space) ---------- */
  const planeSolid = new Plane(new Vector3(0, 1, 0), 100);   // keeps y >= -100 -> everything solid
  const planeWire = new Plane(new Vector3(0, -1, 0), -100);  // keeps y <= -100 -> no wire
  const solidMats = [];
  const mat = (color, o = {}) => { const m = new MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, flatShading: true, clippingPlanes: [planeSolid], ...o }); solidMats.push(m); return m; };
  const wireMat = new MeshBasicMaterial({ color: C.signal, wireframe: true, transparent: true, opacity: 0.85, clippingPlanes: [planeWire], blending: AdditiveBlending, depthWrite: false });

  const mBody = mat(C.body), mBody2 = mat(C.body2), mRed = mat(C.red, { emissive: C.red, emissiveIntensity: 0.25 });
  const mWhite = mat(C.washi, { roughness: 0.4 }), mBlack = mat(0x050505, { roughness: 0.3 });
  const mIris = mat(C.signal, { emissive: C.signal, emissiveIntensity: 0.9 });
  const mMouth = mat(0x2a0302, { side: DoubleSide });
  const mMetal = mat(0x2b2b2d, { metalness: 0.6, roughness: 0.45 });

  const world = new Group(); scene.add(world);
  const rig = new Group(); world.add(rig);
  const M = (geo, m, p = [0, 0, 0], parent = rig) => { const x = new Mesh(geo, m); x.position.set(...p); parent.add(x); return x; };

  /* ---------- body ---------- */
  const body = M(new SphereGeometry(0.55, 9, 7), mBody, [0, 0.62, 0]); body.scale.set(1, 1.05, 0.88);
  const belly = M(new SphereGeometry(0.4, 8, 6), mBody2, [0, 0.55, 0.2]); belly.scale.set(1, 1.1, 0.75);
  const tail = new Group(); tail.position.set(0, 0.35, -0.42); rig.add(tail);
  M(new ConeGeometry(0.06, 0.55, 4), mBody, [0, 0.22, -0.1], tail).rotation.x = -0.8;
  M(new ConeGeometry(0.1, 0.16, 4), mRed, [0, 0.44, -0.3], tail).rotation.x = -0.8;
  for (const s of [-1, 1]) {
    const leg = M(new CapsuleGeometry(0.15, 0.3, 3, 7), mBody, [s * 0.32, 0.2, 0.32]); leg.rotation.x = Math.PI / 2; leg.rotation.z = s * 0.15;
    const foot = M(new SphereGeometry(0.14, 7, 5), mBody2, [s * 0.38, 0.14, 0.62]); foot.scale.set(1, 0.8, 1.2);
    for (let k = -1; k <= 1; k++) { const c = M(new ConeGeometry(0.03, 0.08, 4), mWhite, [s * 0.38 + k * 0.06, 0.12, 0.79]); c.rotation.x = Math.PI / 2; }
  }

  /* ---------- head ---------- */
  const neck = new Group(); neck.position.set(0, 1.1, 0.02); rig.add(neck);
  const R = 0.62;
  const head = M(new SphereGeometry(R, 12, 9), mBody, [0, 0.4, 0], neck); head.scale.set(1.1, 0.94, 1);
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new Group(); ear.position.set(s * 0.36, 0.42, -0.02); ear.rotation.z = -s * 0.42; head.add(ear);
    const outer = M(new ConeGeometry(0.2, 0.9, 4), mBody, [0, 0.42, 0], ear); outer.rotation.y = Math.PI / 4; outer.scale.z = 0.55;
    const inner = M(new ConeGeometry(0.12, 0.62, 3), mRed, [0, 0.36, 0.06], ear); inner.scale.z = 0.3;
    ears.push(ear);
  }
  // eyes: sly slant, half-lidded
  const lids = [];
  for (const s of [-1, 1]) {
    const eye = new Group(); eye.position.set(s * 0.24, 0.1, Math.sqrt(R * R - 0.24 * 0.24 - 0.01) - 0.06); eye.rotation.y = s * 0.38; eye.rotation.z = s * 0.28; head.add(eye);
    const w = M(new SphereGeometry(0.16, 12, 9), mWhite, [0, 0, 0], eye); w.scale.set(1, 0.95, 0.5);
    const iris = M(new SphereGeometry(0.085, 10, 8), mIris, [s * -0.02, -0.02, 0.055], eye); iris.scale.z = 0.5;
    M(new SphereGeometry(0.04, 8, 6), mBlack, [s * -0.02, -0.02, 0.085], eye).scale.z = 0.5;
    M(new SphereGeometry(0.018, 6, 4), mWhite, [s * -0.05, 0.02, 0.1], eye);
    const lidPivot = new Group(); eye.add(lidPivot);
    const lid = M(new SphereGeometry(0.172, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mBody, [0, 0, 0], lidPivot); lid.scale.set(1, 1, 0.62);
    lidPivot.rotation.x = -0.55; // half closed
    lids.push(lidPivot);
  }
  // toothy grin, projected onto the head sphere
  const onHead = (x, y, e = 0.012) => [x, y, Math.sqrt(Math.max(R * R - x * x - y * y, 0)) + e];
  const top = x => -0.14 + 0.85 * x * x, bot = x => -0.32 + 2.85 * x * x, W = 0.31;
  {
    const N = 16, Mr = 4, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const x = -W + (2 * W * i) / N; for (let j = 0; j <= Mr; j++) { const y = top(x) + (bot(x) - top(x)) * (j / Mr); pos.push(...onHead(x, y)); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < Mr; j++) { const a = i * (Mr + 1) + j, b = a + Mr + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    M(g, mMouth, [0, 0, 0], head);
    const tooth = new ConeGeometry(0.032, 0.075, 4);
    const nUp = 9;
    for (let i = 0; i < nUp; i++) { const x = -W * 0.86 + (1.72 * W * i) / (nUp - 1); const t = M(tooth, mWhite, onHead(x, top(x) - 0.03, 0.02), head); t.rotation.set(0.25, 0, Math.PI + x * 1.6); }
    for (let i = 0; i < 4; i++) { const x = -0.17 + (0.34 * i) / 3; const t = M(tooth, mWhite, onHead(x, bot(x) + 0.03, 0.02), head); t.rotation.set(-0.3, 0, x * 2.2); t.scale.setScalar(0.85); }
  }
  M(new ConeGeometry(0.035, 0.06, 3), mBlack, onHead(0, -0.03, 0.02), head).rotation.x = Math.PI / 2 + 0.3; // nose

  /* ---------- laptop on the lap ---------- */
  const laptop = new Group(); laptop.position.set(0, 0.36, 0.62); rig.add(laptop);
  M(new BoxGeometry(0.92, 0.04, 0.56), mMetal, [0, 0, 0], laptop);
  const kb = document.createElement('canvas'); kb.width = 256; kb.height = 128;
  { const x = kb.getContext('2d'); x.fillStyle = '#1a1a1c'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#2f2f33';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) x.fillRect(8 + c * 17.4, 6 + r * 15, 14, 12);
    x.fillRect(60, 82, 136, 12); x.fillStyle = '#26262a'; x.fillRect(90, 100, 76, 24); }
  const kbTex = new CanvasTexture(kb); kbTex.colorSpace = SRGBColorSpace;
  const keys = M(new PlaneGeometry(0.84, 0.48), mat(0xffffff, { map: kbTex, flatShading: false }), [0, 0.021, 0], laptop); keys.rotation.x = -Math.PI / 2;
  const hinge = new Group(); hinge.position.set(0, 0.02, 0.28); hinge.rotation.x = 0.28; laptop.add(hinge);
  M(new BoxGeometry(0.92, 0.5, 0.03), mMetal, [0, 0.25, 0], hinge);
  // screen content (faces the creature)
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 144; const sx = sc.getContext('2d');
  const scTex = new CanvasTexture(sc); scTex.colorSpace = SRGBColorSpace;
  const screen = M(new PlaneGeometry(0.84, 0.43), new MeshBasicMaterial({ map: scTex, clippingPlanes: [planeSolid] }), [0, 0.26, -0.017], hinge); screen.rotation.y = Math.PI;
  solidMats.push(screen.material);
  // RAR86G seal on the lid back
  const seal = M(new PlaneGeometry(0.16, 0.16), new MeshBasicMaterial({ color: C.red, transparent: true, clippingPlanes: [planeSolid] }), [0, 0.27, 0.017], hinge);
  solidMats.push(seal.material);
  { const img = new Image(); img.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(img, 0, 0, 128, 128); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; seal.material.map = t; seal.material.color.set(0xffffff); seal.material.needsUpdate = true; } catch (e) {} }; img.src = stage.dataset.seal || 'assets/img/seal.svg'; }
  const glow = new PointLight(C.signal, 1.6, 2.2, 1.5); glow.position.set(0, 0.62, 0.62); rig.add(glow);

  const lines = [];
  const toks = ['const', 'let', 'fn', 'void', 'root86', '=>', '{', '}', '0x86', 'await', 'relay', 'mtls', 'ed25519', 'if', 'return', '//todo', 'ship()', 'build', 'agent', 'scan'];
  const newLine = () => { let s = '  '.repeat((Math.random() * 3) | 0); const n = 2 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) s += toks[(Math.random() * toks.length) | 0] + ' '; return { s, red: Math.random() < 0.25 }; };
  for (let i = 0; i < 11; i++) lines.push(newLine());
  let typed = 0;
  function drawScreen() {
    sx.fillStyle = '#070707'; sx.fillRect(0, 0, 256, 144);
    sx.font = '11px monospace'; sx.textBaseline = 'top';
    sx.fillStyle = '#c8221b'; sx.fillRect(0, 0, 256, 12); sx.fillStyle = '#070707'; sx.fillText('rar86g :: next_project.ts', 6, 1);
    for (let i = 0; i < lines.length; i++) {
      const L = lines[i]; const last = i === lines.length - 1; const txt = last ? L.s.slice(0, typed) : L.s;
      sx.fillStyle = L.red ? '#ff4a3d' : 'rgba(242,239,232,.78)'; sx.fillText(txt, 8, 16 + i * 11.5);
      if (last && (performance.now() / 400 | 0) % 2) { sx.fillStyle = '#ff4a3d'; sx.fillRect(8 + sx.measureText(txt).width, 17 + i * 11.5, 6, 10); }
    }
    scTex.needsUpdate = true;
  }
  function typeChar() { const L = lines[lines.length - 1]; typed++; if (typed > L.s.length + 2) { lines.shift(); lines.push(newLine()); typed = 0; } }

  /* ---------- arms ---------- */
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new Group(); sh.position.set(s * 0.44, 0.86, 0.08); rig.add(sh);
    M(new CapsuleGeometry(0.085, 0.22, 3, 7), mBody, [0, -0.16, 0], sh);
    const el = new Group(); el.position.set(0, -0.32, 0); sh.add(el);
    M(new CapsuleGeometry(0.075, 0.22, 3, 7), mBody, [0, -0.15, 0], el);
    const hand = M(new SphereGeometry(0.1, 8, 6), mBody2, [0, -0.32, 0], el); hand.scale.set(1.1, 0.8, 1.15);
    for (let k = -1; k <= 1; k++) { const f = M(new ConeGeometry(0.022, 0.07, 4), mWhite, [k * 0.045, -0.06, 0.06], hand); f.rotation.x = -1.2; }
    arms.push({ s, sh, el, hit: 0, next: 0 });
  }

  /* ---------- floor ---------- */
  const shadowC = document.createElement('canvas'); shadowC.width = shadowC.height = 128;
  { const x = shadowC.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const shadow = M(new CircleGeometry(1.1, 32), new MeshBasicMaterial({ map: new CanvasTexture(shadowC), transparent: true, depthWrite: false }), [0, 0.003, 0.1], world); shadow.rotation.x = -Math.PI / 2;
  const ringMat = new MeshBasicMaterial({ color: C.signal, transparent: true, opacity: 0.35, side: DoubleSide, depthWrite: false });
  for (const [r0, r1, o] of [[1.35, 1.37, 0.35], [1.6, 1.61, 0.18]]) { const rm = ringMat.clone(); rm.opacity = o; const r = M(new RingGeometry(r0, r1, 64), rm, [0, 0.002, 0], world); r.rotation.x = -Math.PI / 2; }
  const ticks = new Group(); world.add(ticks);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const t = M(new PlaneGeometry(0.012, i % 6 ? 0.06 : 0.14), ringMat, [Math.sin(a) * 1.47, 0.002, Math.cos(a) * 1.47], ticks); t.rotation.set(-Math.PI / 2, 0, -a); }

  /* ---------- wireframe twins ---------- */
  const solids = []; rig.traverse(o => { if (o.isMesh && o.material !== wireMat) solids.push(o); });
  const wires = solids.map(o => { const w = new Mesh(o.geometry, wireMat); w.visible = false; o.add(w); return w; });

  /* ---------- matrix code rain + scan ring ---------- */
  const gc = document.createElement('canvas'); gc.width = 256; gc.height = 512; const gx = gc.getContext('2d');
  const glyphs = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾙﾚﾛﾜ0186RAG';
  gx.fillStyle = '#000'; gx.fillRect(0, 0, 256, 512); gx.font = 'bold 15px monospace'; gx.textBaseline = 'top';
  for (let c = 0; c < 16; c++) { if (Math.random() < 0.3) continue; const len = 8 + ((Math.random() * 22) | 0), y0 = (Math.random() * 32) | 0;
    for (let k = 0; k < len; k++) { const a = k === len - 1 ? 1 : 0.15 + 0.6 * (k / len); gx.fillStyle = k === len - 1 ? `rgba(255,220,210,${a})` : `rgba(255,74,61,${a})`; gx.fillText(glyphs[(Math.random() * glyphs.length) | 0], c * 16, ((y0 + k) % 32) * 16); } }
  const rainTex = new CanvasTexture(gc); rainTex.wrapS = rainTex.wrapT = RepeatWrapping; rainTex.repeat.set(4, 1.2);
  const rainMat = new MeshBasicMaterial({ map: rainTex, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  const rain = M(new CylinderGeometry(1.25, 1.25, 2.8, 28, 1, true), rainMat, [0, 1.35, 0], world);
  const rainTex2 = rainTex.clone(); rainTex2.repeat.set(3, 0.9); rainTex2.needsUpdate = true;
  const rainMat2 = rainMat.clone(); rainMat2.map = rainTex2;
  const rain2 = M(new CylinderGeometry(0.95, 0.95, 2.8, 24, 1, true), rainMat2, [0, 1.35, 0], world); rain2.rotation.y = 1;
  rain.visible = rain2.visible = false;
  const scan = M(new RingGeometry(0.0, 1.0, 48), new MeshBasicMaterial({ color: C.signal, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }), [0, 0, 0], world);
  scan.rotation.x = -Math.PI / 2; scan.visible = false;
  const scanEdge = M(new RingGeometry(0.98, 1.02, 48), new MeshBasicMaterial({ color: 0xffd0c8, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }), [0, 0, 0], world);
  scanEdge.rotation.x = -Math.PI / 2; scanEdge.visible = false;

  const Y0 = -0.05, Y1 = 2.25;
  let fx = null, nextFx = 4.5;
  const setSweep = (h, wireBelow) => {
    // wireBelow: region under h is wireframe, above is solid; else the other way round
    if (wireBelow) { planeSolid.normal.set(0, 1, 0); planeSolid.constant = -h; planeWire.normal.set(0, -1, 0); planeWire.constant = h; }
    else { planeSolid.normal.set(0, -1, 0); planeSolid.constant = h; planeWire.normal.set(0, 1, 0); planeWire.constant = -h; }
    for (const o of [scan, scanEdge]) { o.position.y = h; const r = 0.75 + 0.35 * Math.sin(Math.min(Math.max((h - Y0) / (Y1 - Y0), 0), 1) * Math.PI); o.scale.setScalar(r); }
  };
  const resetSweep = () => { planeSolid.normal.set(0, 1, 0); planeSolid.constant = 100; planeWire.normal.set(0, -1, 0); planeWire.constant = -100; };
  const showFx = on => { for (const w of wires) w.visible = on; rain.visible = rain2.visible = scan.visible = scanEdge.visible = on; };
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------- loop ---------- */
  let w = 0, h = 0;
  function resize() { const r = stage.getBoundingClientRect(); if (!r.width || !r.height) return; w = r.width; h = r.height; renderer.setSize(w, h, false); cam.aspect = w / h;
    const fit = w / h < 1 ? 1 / (w / h) : 1; cam.position.set(0, 2.45 * fit, 6.3 * fit); cam.lookAt(0, 1.02, 0); cam.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(stage); resize();

  let t = 0, last = performance.now(), scrT = 0, typeT = 0, blinkT = 2, lookT = 6, look = 0, earT = 3;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
    world.rotation.y = -0.5 + t * 0.22;
    // typing
    for (const a of arms) {
      if (t > a.next) { a.hit = 1; a.next = t + 0.09 + Math.random() * 0.16; if (a.s > 0) typeChar(); }
      a.hit = Math.max(0, a.hit - dt * 9);
      const tap = Math.sin(a.hit * Math.PI);
      a.sh.rotation.set(-0.95 - tap * 0.08, 0, a.s * 0.12);
      a.el.rotation.set(-0.85 + tap * 0.25, 0, -a.s * 0.25 + Math.sin(t * 0.7 + a.s) * 0.08);
    }
    // head: bob, occasional look at the viewer, blink, ear twitch
    lookT -= dt; if (lookT < 0) { look = look ? 0 : 1; lookT = look ? 1.6 : 5 + Math.random() * 5; }
    const lookAt = look ? -world.rotation.y : 0;
    neck.rotation.y += (Math.atan2(Math.sin(lookAt), Math.cos(lookAt)) * 0.75 * look - neck.rotation.y) * Math.min(1, dt * 4);
    neck.rotation.x = (look ? -0.05 : 0.22) + Math.sin(t * 9) * 0.015;
    neck.position.y = 1.1 + Math.abs(Math.sin(t * 4.5)) * 0.012;
    blinkT -= dt; if (blinkT < -0.14) blinkT = 2 + Math.random() * 4;
    const lidX = blinkT < 0 ? 0.25 : look ? -0.75 : -0.5; for (const l of lids) l.rotation.x += (lidX - l.rotation.x) * Math.min(1, dt * 22);
    earT -= dt; const tw = earT < 0 ? Math.sin(-earT * 30) * 0.12 * Math.max(0, 1 + earT * 3) : 0; if (earT < -0.4) earT = 3 + Math.random() * 5;
    ears.forEach((e, i) => { e.rotation.x = i ? tw : 0; });
    tail.rotation.z = Math.sin(t * 2.1) * 0.35;
    glow.intensity = 1.4 + Math.sin(t * 13) * 0.08 + Math.random() * 0.1;
    scrT += dt; if (scrT > 0.1) { scrT = 0; drawScreen(); }

    // matrix / wireframe sweep
    if (!fx && t > nextFx) { fx = { t: 0 }; showFx(true); }
    if (fx) {
      fx.t += dt; const T1 = 1.6, HOLD = 1.4, T2 = 1.6, f = fx.t;
      let o;
      if (f < T1) { setSweep(Y0 + (Y1 - Y0) * ease(f / T1), true); o = f / T1; }
      else if (f < T1 + HOLD) { setSweep(Y1 + 1, true); o = 1; }
      else if (f < T1 + HOLD + T2) { const k = (f - T1 - HOLD) / T2; setSweep(Y0 + (Y1 - Y0) * ease(k), false); o = 1 - k; }
      else { fx = null; resetSweep(); showFx(false); nextFx = t + 9 + Math.random() * 7; o = 0; }
      const edge = fx && (f < T1 || f > T1 + HOLD) ? 1 : 0;
      rainMat.opacity = 0.55 * o; rainMat2.opacity = 0.35 * o;
      scan.material.opacity = 0.12 * edge; scanEdge.material.opacity = 0.9 * edge;
      rainTex.offset.y += dt * 0.35; rainTex2.offset.y += dt * 0.55;
      wireMat.opacity = 0.42 + Math.random() * 0.18;
    }
    renderer.render(scene, cam);
  }

  let running = false, inView = false, raf = 0;
  const loop = now => { frame(now); raf = requestAnimationFrame(loop); };
  const update = () => { const go = inView && !document.hidden && !reduce; if (go && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); } else if (!go && running) { running = false; cancelAnimationFrame(raf); } };
  if (reduce) { drawScreen(); for (const a of arms) a.next = 1e9; t = 0; frame(performance.now()); world.rotation.y = 0.45; renderer.render(scene, cam);
    new ResizeObserver(() => renderer.render(scene, cam)).observe(stage); }
  new IntersectionObserver(es => { inView = es[0].isIntersecting; update(); }, { rootMargin: '80px' }).observe(stage);
  document.addEventListener('visibilitychange', update);
  stage.classList.add('mascot--on');
  // test hook: force the wireframe effect now
  stage.addEventListener('mascot:fx', () => { if (!fx) nextFx = t; });
}

window.RAR86GMascot = { init };
