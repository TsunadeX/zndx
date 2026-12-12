/* RAR86G mascot — original creature (own design), procedural Three.js.
   Two scenes:
     mode "card"  : "More soon." block — sits, types, slowly rotates, wireframe + code-rain sweep
     mode "realm" : "Welcome to the RAR86G realm" — kicks its legs, hops left/right, leans; magic environment
                    (flowing wireframe terrain, rune circle, floating sparks + glyphs) with a wireframe wave every few seconds
   Build: tools/mascot/build.sh  ->  assets/js/mascot-3d.js (IIFE, three bundled + tree-shaken) */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Plane, Vector3, Color, Fog,
  SphereGeometry, ConeGeometry, CapsuleGeometry, BoxGeometry, PlaneGeometry, CylinderGeometry, RingGeometry, CircleGeometry, BufferGeometry, Float32BufferAttribute, BufferAttribute,
  MeshStandardMaterial, MeshBasicMaterial, PointsMaterial, Points, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace, RepeatWrapping,
  HemisphereLight, DirectionalLight, PointLight, AdditiveBlending, DoubleSide
} from 'three';

const C = { body: 0x1d1b1a, body2: 0x2a2725, red: 0xc8221b, signal: 0xff4a3d, washi: 0xf2efe8, void: 0x030303 };
const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾙﾚﾛﾜ0186RAG';
const rnd = a => a[(Math.random() * a.length) | 0];
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = c => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; };
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* =================================================================== creature */
function buildCreature(stage, planeSolid, planeWire) {
  const mat = (color, o = {}) => new MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, flatShading: true, clippingPlanes: [planeSolid], ...o });
  const wireMat = new MeshBasicMaterial({ color: C.signal, wireframe: true, transparent: true, opacity: 0.5, clippingPlanes: [planeWire], blending: AdditiveBlending, depthWrite: false, fog: false });

  const mBody = mat(C.body), mBody2 = mat(C.body2), mRed = mat(C.red, { emissive: C.red, emissiveIntensity: 0.25 });
  const mWhite = mat(C.washi, { roughness: 0.4 }), mBlack = mat(0x050505, { roughness: 0.3 });
  const mIris = mat(C.signal, { emissive: C.signal, emissiveIntensity: 0.9 });
  const mMouth = mat(0x2a0302, { side: DoubleSide });
  const mMetal = mat(0x2b2b2d, { metalness: 0.6, roughness: 0.45 });

  const rig = new Group();
  const M = (geo, m, p = [0, 0, 0], parent = rig) => { const x = new Mesh(geo, m); x.position.set(...p); parent.add(x); return x; };

  /* body */
  M(new SphereGeometry(0.55, 9, 7), mBody, [0, 0.62, 0]).scale.set(1, 1.05, 0.88);
  M(new SphereGeometry(0.4, 8, 6), mBody2, [0, 0.55, 0.2]).scale.set(1, 1.1, 0.75);
  const tail = new Group(); tail.position.set(0, 0.35, -0.42); rig.add(tail);
  M(new ConeGeometry(0.06, 0.55, 4), mBody, [0, 0.22, -0.1], tail).rotation.x = -0.8;
  M(new ConeGeometry(0.1, 0.16, 4), mRed, [0, 0.44, -0.3], tail).rotation.x = -0.8;
  // legs on hip pivots so they can kick
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new Group(); hip.position.set(s * 0.3, 0.22, 0.12); rig.add(hip);
    const leg = M(new CapsuleGeometry(0.15, 0.3, 3, 7), mBody, [s * 0.02, -0.02, 0.2], hip); leg.rotation.x = Math.PI / 2; leg.rotation.z = s * 0.15;
    const foot = M(new SphereGeometry(0.14, 7, 5), mBody2, [s * 0.08, -0.08, 0.5], hip); foot.scale.set(1, 0.8, 1.2);
    for (let k = -1; k <= 1; k++) { const c = M(new ConeGeometry(0.03, 0.08, 4), mWhite, [s * 0.08 + k * 0.06, -0.1, 0.67], hip); c.rotation.x = Math.PI / 2; }
    legs.push({ s, hip });
  }

  /* head */
  const neck = new Group(); neck.position.set(0, 1.1, 0.02); rig.add(neck);
  const R = 0.62;
  const head = M(new SphereGeometry(R, 12, 9), mBody, [0, 0.4, 0], neck); head.scale.set(1.1, 0.94, 1);
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new Group(); ear.position.set(s * 0.36, 0.42, -0.02); ear.rotation.z = -s * 0.42; head.add(ear);
    const outer = M(new ConeGeometry(0.2, 0.9, 4), mBody, [0, 0.42, 0], ear); outer.rotation.y = Math.PI / 4; outer.scale.z = 0.55;
    M(new ConeGeometry(0.12, 0.62, 3), mRed, [0, 0.36, 0.06], ear).scale.z = 0.3;
    ears.push({ s, ear });
  }
  const lids = [];
  for (const s of [-1, 1]) {
    const eye = new Group(); eye.position.set(s * 0.24, 0.1, Math.sqrt(R * R - 0.24 * 0.24 - 0.01) - 0.06); eye.rotation.y = s * 0.38; eye.rotation.z = s * 0.28; head.add(eye);
    M(new SphereGeometry(0.16, 12, 9), mWhite, [0, 0, 0], eye).scale.set(1, 0.95, 0.5);
    M(new SphereGeometry(0.085, 10, 8), mIris, [s * -0.02, -0.02, 0.055], eye).scale.z = 0.5;
    M(new SphereGeometry(0.04, 8, 6), mBlack, [s * -0.02, -0.02, 0.085], eye).scale.z = 0.5;
    M(new SphereGeometry(0.018, 6, 4), mWhite, [s * -0.05, 0.02, 0.1], eye);
    const lidPivot = new Group(); eye.add(lidPivot);
    M(new SphereGeometry(0.172, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mBody, [0, 0, 0], lidPivot).scale.set(1, 1, 0.62);
    lidPivot.rotation.x = -0.55;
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
    for (let i = 0; i < 9; i++) { const x = -W * 0.86 + (1.72 * W * i) / 8; M(tooth, mWhite, onHead(x, top(x) - 0.03, 0.02), head).rotation.set(0.25, 0, Math.PI + x * 1.6); }
    for (let i = 0; i < 4; i++) { const x = -0.17 + (0.34 * i) / 3; const t = M(tooth, mWhite, onHead(x, bot(x) + 0.03, 0.02), head); t.rotation.set(-0.3, 0, x * 2.2); t.scale.setScalar(0.85); }
  }
  M(new ConeGeometry(0.035, 0.06, 3), mBlack, onHead(0, -0.03, 0.02), head).rotation.x = Math.PI / 2 + 0.3;

  /* laptop on the lap */
  const laptop = new Group(); laptop.position.set(0, 0.36, 0.62); rig.add(laptop);
  M(new BoxGeometry(0.92, 0.04, 0.56), mMetal, [0, 0, 0], laptop);
  const kb = canvas(256, 128);
  { const x = kb.getContext('2d'); x.fillStyle = '#1a1a1c'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#2f2f33';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) x.fillRect(8 + c * 17.4, 6 + r * 15, 14, 12);
    x.fillRect(60, 82, 136, 12); x.fillStyle = '#26262a'; x.fillRect(90, 100, 76, 24); }
  M(new PlaneGeometry(0.84, 0.48), mat(0xffffff, { map: tex(kb), flatShading: false }), [0, 0.021, 0], laptop).rotation.x = -Math.PI / 2;
  const hinge = new Group(); hinge.position.set(0, 0.02, 0.28); hinge.rotation.x = 0.28; laptop.add(hinge);
  M(new BoxGeometry(0.92, 0.5, 0.03), mMetal, [0, 0.25, 0], hinge);
  const sc = canvas(256, 144), sx = sc.getContext('2d'), scTex = tex(sc);
  M(new PlaneGeometry(0.84, 0.43), new MeshBasicMaterial({ map: scTex, clippingPlanes: [planeSolid] }), [0, 0.26, -0.017], hinge).rotation.y = Math.PI;
  const sealMat = new MeshBasicMaterial({ color: C.red, transparent: true, clippingPlanes: [planeSolid] });
  M(new PlaneGeometry(0.16, 0.16), sealMat, [0, 0.27, 0.017], hinge);
  { const img = new Image(); img.onload = () => { try { const c = canvas(128, 128); c.getContext('2d').drawImage(img, 0, 0, 128, 128); sealMat.map = tex(c); sealMat.color.set(0xffffff); sealMat.needsUpdate = true; } catch (e) {} }; img.src = stage.dataset.seal || 'assets/img/seal.svg'; }
  const glow = new PointLight(C.signal, 1.6, 2.2, 1.5); glow.position.set(0, 0.62, 0.62); rig.add(glow);

  const lines = [];
  const toks = ['const', 'let', 'fn', 'void', 'root86', '=>', '{', '}', '0x86', 'await', 'relay', 'mtls', 'ed25519', 'if', 'return', '//todo', 'ship()', 'build', 'agent', 'scan', 'realm', 'summon()'];
  const newLine = () => { let s = '  '.repeat((Math.random() * 3) | 0); const n = 2 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) s += rnd(toks) + ' '; return { s, red: Math.random() < 0.25 }; };
  for (let i = 0; i < 11; i++) lines.push(newLine());
  let typed = 0;
  function drawScreen(title) {
    sx.fillStyle = '#070707'; sx.fillRect(0, 0, 256, 144);
    sx.font = '11px monospace'; sx.textBaseline = 'top';
    sx.fillStyle = '#c8221b'; sx.fillRect(0, 0, 256, 12); sx.fillStyle = '#070707'; sx.fillText(title, 6, 1);
    for (let i = 0; i < lines.length; i++) {
      const L = lines[i], last = i === lines.length - 1, txt = last ? L.s.slice(0, typed) : L.s;
      sx.fillStyle = L.red ? '#ff4a3d' : 'rgba(242,239,232,.78)'; sx.fillText(txt, 8, 16 + i * 11.5);
      if (last && (performance.now() / 400 | 0) % 2) { sx.fillStyle = '#ff4a3d'; sx.fillRect(8 + sx.measureText(txt).width, 17 + i * 11.5, 6, 10); }
    }
    scTex.needsUpdate = true;
  }
  function typeChar() { const L = lines[lines.length - 1]; typed++; if (typed > L.s.length + 2) { lines.shift(); lines.push(newLine()); typed = 0; } }

  /* arms */
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new Group(); sh.position.set(s * 0.44, 0.86, 0.08); rig.add(sh);
    M(new CapsuleGeometry(0.085, 0.22, 3, 7), mBody, [0, -0.16, 0], sh);
    const el = new Group(); el.position.set(0, -0.32, 0); sh.add(el);
    M(new CapsuleGeometry(0.075, 0.22, 3, 7), mBody, [0, -0.15, 0], el);
    const hand = M(new SphereGeometry(0.1, 8, 6), mBody2, [0, -0.32, 0], el); hand.scale.set(1.1, 0.8, 1.15);
    for (let k = -1; k <= 1; k++) M(new ConeGeometry(0.022, 0.07, 4), mWhite, [k * 0.045, -0.06, 0.06], hand).rotation.x = -1.2;
    arms.push({ s, sh, el, hit: 0, next: 0 });
  }

  /* wireframe twins */
  const solids = []; rig.traverse(o => { if (o.isMesh) solids.push(o); });
  const wires = solids.map(o => { const w = new Mesh(o.geometry, wireMat); w.visible = false; o.add(w); return w; });

  // shared idle animation: typing, head, blink, ears, tail
  let blinkT = 2, lookT = 6, look = 0, earT = 3, scrT = 0;
  function animate(t, dt, { facing = 0, typing = true, title = 'rar86g :: next_project.ts', earBase = 0.42 } = {}) {
    for (const a of arms) {
      if (typing && t > a.next) { a.hit = 1; a.next = t + 0.09 + Math.random() * 0.16; if (a.s > 0) typeChar(); }
      a.hit = Math.max(0, a.hit - dt * 9);
      const tap = Math.sin(a.hit * Math.PI);
      a.sh.rotation.set(-0.95 - tap * 0.08, 0, a.s * 0.12);
      a.el.rotation.set(-0.85 + tap * 0.25, 0, -a.s * 0.25 + Math.sin(t * 0.7 + a.s) * 0.08);
    }
    lookT -= dt; if (lookT < 0) { look = look ? 0 : 1; lookT = look ? 1.6 : 5 + Math.random() * 5; }
    const want = look ? Math.atan2(Math.sin(facing), Math.cos(facing)) * 0.75 : 0;
    neck.rotation.y += (want - neck.rotation.y) * Math.min(1, dt * 4);
    neck.rotation.x = (look ? -0.05 : 0.22) + Math.sin(t * 9) * 0.015;
    neck.position.y = 1.1 + Math.abs(Math.sin(t * 4.5)) * 0.012;
    blinkT -= dt; if (blinkT < -0.14) blinkT = 2 + Math.random() * 4;
    const lidX = blinkT < 0 ? 0.25 : look ? -0.75 : -0.5; for (const l of lids) l.rotation.x += (lidX - l.rotation.x) * Math.min(1, dt * 22);
    earT -= dt; const tw = earT < 0 ? Math.sin(-earT * 30) * 0.12 * Math.max(0, 1 + earT * 3) : 0; if (earT < -0.4) earT = 3 + Math.random() * 5;
    ears.forEach((e, i) => { e.ear.rotation.x = i ? tw : 0; e.ear.rotation.z = -e.s * earBase; });
    tail.rotation.z = Math.sin(t * 2.1) * 0.35;
    glow.intensity = 1.4 + Math.sin(t * 13) * 0.08 + Math.random() * 0.1;
    scrT += dt; if (scrT > 0.1 || dt === 0) { scrT = 0; drawScreen(title); }
  }
  return { rig, legs, wires, wireMat, animate };
}

/* =================================================================== sweep (wireframe + code rain) */
function glyphRainTexture() {
  const gc = canvas(256, 512), gx = gc.getContext('2d');
  gx.fillStyle = '#000'; gx.fillRect(0, 0, 256, 512); gx.font = 'bold 15px monospace'; gx.textBaseline = 'top';
  for (let c = 0; c < 16; c++) { if (Math.random() < 0.3) continue; const len = 8 + ((Math.random() * 22) | 0), y0 = (Math.random() * 32) | 0;
    for (let k = 0; k < len; k++) { const a = k === len - 1 ? 1 : 0.15 + 0.6 * (k / len); gx.fillStyle = k === len - 1 ? `rgba(255,220,210,${a})` : `rgba(255,74,61,${a})`; gx.fillText(rnd(GLYPHS), c * 16, ((y0 + k) % 32) * 16); } }
  const t = new CanvasTexture(gc); t.wrapS = t.wrapT = RepeatWrapping; return t;
}
function buildSweep(parent, creature, planeSolid, planeWire, { Y0 = -0.05, Y1 = 2.25, radius = 1.25 } = {}) {
  const g = new Group(); parent.add(g);
  const rainTex = glyphRainTexture(); rainTex.repeat.set(4, 1.2);
  const rainMat = new MeshBasicMaterial({ map: rainTex, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false });
  const rain = new Mesh(new CylinderGeometry(radius, radius, 2.8, 28, 1, true), rainMat); rain.position.y = 1.35; g.add(rain);
  const rainTex2 = rainTex.clone(); rainTex2.repeat.set(3, 0.9); rainTex2.needsUpdate = true;
  const rainMat2 = rainMat.clone(); rainMat2.map = rainTex2;
  const rain2 = new Mesh(new CylinderGeometry(radius * 0.76, radius * 0.76, 2.8, 24, 1, true), rainMat2); rain2.position.y = 1.35; rain2.rotation.y = 1; g.add(rain2);
  const mk = (geo, color) => { const m = new Mesh(geo, new MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false })); m.rotation.x = -Math.PI / 2; g.add(m); return m; };
  const scan = mk(new RingGeometry(0, 1, 48), C.signal), scanEdge = mk(new RingGeometry(0.98, 1.02, 48), 0xffd0c8);
  g.visible = false;
  const setSweep = (h, wireBelow, y0, y1) => {
    if (wireBelow) { planeSolid.normal.set(0, 1, 0); planeSolid.constant = -h; planeWire.normal.set(0, -1, 0); planeWire.constant = h; }
    else { planeSolid.normal.set(0, -1, 0); planeSolid.constant = h; planeWire.normal.set(0, 1, 0); planeWire.constant = -h; }
    const r = 0.75 + 0.35 * Math.sin(Math.min(Math.max((h - y0) / (y1 - y0), 0), 1) * Math.PI);
    const local = h - g.getWorldPosition(tmp).y;
    for (const o of [scan, scanEdge]) { o.position.y = local; o.scale.setScalar(r); }
  };
  const tmp = new Vector3();
  const reset = () => { planeSolid.normal.set(0, 1, 0); planeSolid.constant = 100; planeWire.normal.set(0, -1, 0); planeWire.constant = -100; };
  const show = on => { for (const w of creature.wires) w.visible = on; g.visible = on; };
  let fx = null;
  return {
    get active() { return !!fx; },
    start() { if (fx) return; fx = { t: 0 }; show(true); },
    update(dt, baseY = 0) {
      if (!fx) return 0;
      fx.t += dt; const T1 = 1.6, HOLD = 1.4, T2 = 1.6, f = fx.t; let o;
      const y0 = Y0 + baseY, y1 = Y1 + baseY;
      if (f < T1) { setSweep(y0 + (y1 - y0) * ease(f / T1), true, y0, y1); o = f / T1; }
      else if (f < T1 + HOLD) { setSweep(y1 + 1, true, y0, y1); o = 1; }
      else if (f < T1 + HOLD + T2) { const k = (f - T1 - HOLD) / T2; setSweep(y0 + (y1 - y0) * ease(k), false, y0, y1); o = 1 - k; }
      else { fx = null; reset(); show(false); return 0; }
      const edge = f < T1 || f > T1 + HOLD ? 1 : 0;
      rainMat.opacity = 0.55 * o; rainMat2.opacity = 0.35 * o;
      scan.material.opacity = 0.12 * edge; scanEdge.material.opacity = 0.9 * edge;
      rainTex.offset.y += dt * 0.35; rainTex2.offset.y += dt * 0.55;
      creature.wireMat.opacity = 0.42 + Math.random() * 0.18;
      return o;
    }
  };
}

/* =================================================================== shared runtime */
function makeRenderer(stage, maxDpr) {
  let renderer;
  try { renderer = new WebGLRenderer({ antialias: (devicePixelRatio || 1) < 2, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { stage.classList.add('mascot--off'); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.localClippingEnabled = true;
  renderer.setClearColor(0x000000, 0);
  stage.appendChild(renderer.domElement);
  return renderer;
}
function lights(scene) {
  scene.add(new HemisphereLight(0x8a8580, 0x0a0505, 0.9));
  const key = new DirectionalLight(0xfff4ea, 1.7); key.position.set(2.5, 4, 3.5); scene.add(key);
  const rim = new DirectionalLight(C.signal, 2.4); rim.position.set(-3, 2.5, -3.5); scene.add(rim);
}
function runLoop(stage, frame, reduce, still) {
  let running = false, inView = false, raf = 0, last = performance.now();
  const loop = now => { const dt = Math.min((now - last) / 1000, 0.05); last = now; frame(dt); raf = requestAnimationFrame(loop); };
  const update = () => { const go = inView && !document.hidden && !reduce; if (go && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); } else if (!go && running) { running = false; cancelAnimationFrame(raf); } };
  if (reduce) still();
  new IntersectionObserver(es => { inView = es[0].isIntersecting; update(); }, { rootMargin: '80px' }).observe(stage);
  document.addEventListener('visibilitychange', update);
  stage.classList.add('mascot--on');
}
const clipPlanes = () => [new Plane(new Vector3(0, 1, 0), 100), new Plane(new Vector3(0, -1, 0), -100)];
function shadowMesh(radius, alpha) {
  const c = canvas(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(0,0,0,${alpha})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const m = new Mesh(new CircleGeometry(radius, 32), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, fog: false }));
  m.rotation.x = -Math.PI / 2; return m;
}

/* =================================================================== mode: card ("More soon.") */
function initCard(stage) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = makeRenderer(stage, small ? 1.5 : 1.75); if (!renderer) return;
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 0.1, 50);
  lights(scene);
  const [planeSolid, planeWire] = clipPlanes();
  const world = new Group(); scene.add(world);
  const cr = buildCreature(stage, planeSolid, planeWire); world.add(cr.rig);

  const shadow = shadowMesh(1.1, 0.85); shadow.position.set(0, 0.003, 0.1); world.add(shadow);
  const ringMat = new MeshBasicMaterial({ color: C.signal, transparent: true, opacity: 0.35, side: DoubleSide, depthWrite: false });
  for (const [r0, r1, o] of [[1.35, 1.37, 0.35], [1.6, 1.61, 0.18]]) { const rm = ringMat.clone(); rm.opacity = o; const r = new Mesh(new RingGeometry(r0, r1, 64), rm); r.position.y = 0.002; r.rotation.x = -Math.PI / 2; world.add(r); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const t = new Mesh(new PlaneGeometry(0.012, i % 6 ? 0.06 : 0.14), ringMat); t.position.set(Math.sin(a) * 1.47, 0.002, Math.cos(a) * 1.47); t.rotation.set(-Math.PI / 2, 0, -a); world.add(t); }

  const sweep = buildSweep(world, cr, planeSolid, planeWire);

  function resize() { const r = stage.getBoundingClientRect(); if (!r.width || !r.height) return; renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height;
    const fit = cam.aspect < 1 ? 1 / cam.aspect : 1; cam.position.set(0, 2.45 * fit, 6.3 * fit); cam.lookAt(0, 1.02, 0); cam.updateProjectionMatrix(); if (reduce) renderer.render(scene, cam); }
  new ResizeObserver(resize).observe(stage); resize();

  let t = 0, nextFx = 4.5;
  function frame(dt) {
    t += dt;
    world.rotation.y = -0.5 + t * 0.22;
    cr.animate(t, dt, { facing: -world.rotation.y });
    if (!sweep.active && t > nextFx) sweep.start();
    if (sweep.active) { sweep.update(dt); if (!sweep.active) nextFx = t + 9 + Math.random() * 7; }
    renderer.render(scene, cam);
  }
  runLoop(stage, frame, reduce, () => { cr.animate(0, 0, { typing: false }); world.rotation.y = 0.45; renderer.render(scene, cam); });
  stage.addEventListener('mascot:fx', () => { nextFx = t; });
}

/* =================================================================== mode: realm */
function initRealm(stage) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const spotEl = document.querySelector(stage.dataset.mascotSpot || '[data-mascot-spot]');
  const renderer = makeRenderer(stage, small ? 1.35 : 1.5); if (!renderer) return;
  const scene = new Scene(), cam = new PerspectiveCamera(32, 1, 0.1, 80);
  scene.fog = new Fog(C.void, 10, 30);
  lights(scene);
  const [planeSolid, planeWire] = clipPlanes();
  const world = new Group(); scene.add(world);

  /* --- flowing wireframe terrain --- */
  const TW = 44, TD = 30, SX = small ? 56 : 80, SZ = small ? 38 : 54;
  const tGeo = new PlaneGeometry(TW, TD, SX, SZ); tGeo.rotateX(-Math.PI / 2); tGeo.translate(0, 0, -6);
  const tPos = tGeo.attributes.position, base = Float32Array.from(tPos.array);
  const tCol = new BufferAttribute(new Float32Array(tPos.count * 3), 3); tGeo.setAttribute('color', tCol);
  const terrain = new Mesh(tGeo, new MeshBasicMaterial({ wireframe: true, vertexColors: true, transparent: true, opacity: 0.75, blending: AdditiveBlending, depthWrite: false }));
  world.add(terrain);
  const dim = new Color(0x160302), hot = new Color(0xffb0a4), mid = new Color(C.signal);

  /* --- rune circle under the mascot --- */
  const rc = canvas(512, 512);
  { const x = rc.getContext('2d'); x.translate(256, 256); x.strokeStyle = '#ff4a3d'; x.fillStyle = '#ff4a3d';
    x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 250, 0, 7); x.stroke(); x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, 212, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 150, 0, 7); x.stroke();
    x.font = 'bold 26px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 0; i < 28; i++) { x.save(); x.rotate((i / 28) * Math.PI * 2); x.fillText(rnd(GLYPHS), 0, -231); x.restore(); }
    x.lineWidth = 2; for (let k = 0; k < 2; k++) { x.beginPath(); for (let i = 0; i <= 3; i++) { const a = (i / 3) * Math.PI * 2 + k * Math.PI; x.lineTo(Math.sin(a) * 150, -Math.cos(a) * 150); } x.stroke(); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; x.beginPath(); x.arc(Math.sin(a) * 181, -Math.cos(a) * 181, 9, 0, 7); x.stroke(); } }
  const rune = new Mesh(new PlaneGeometry(3.4, 3.4), new MeshBasicMaterial({ map: new CanvasTexture(rc), transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false, fog: false }));
  rune.rotation.x = -Math.PI / 2; rune.position.y = 0.01; world.add(rune);

  /* --- glow + sparks + floating glyphs --- */
  const gc = canvas(64, 64);
  { const x = gc.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const dot = new CanvasTexture(gc);
  const halo = new Sprite(new SpriteMaterial({ map: dot, color: 0xc8221b, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.set(6.5, 6.5, 1); halo.position.set(0, 1.3, -1.6); world.add(halo);
  const NP = small ? 140 : 240, pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3), pSeed = [];
  for (let i = 0; i < NP; i++) { const c = Math.random() < 0.6 ? mid : new Color(C.washi); pCol.set([c.r, c.g, c.b], i * 3);
    pSeed.push({ a: Math.random() * 6.28, r: 1.2 + Math.random() * 6, y: Math.random() * 5, v: 0.12 + Math.random() * 0.35, w: (Math.random() - 0.5) * 0.25 }); }
  const pGeo = new BufferGeometry(); pGeo.setAttribute('position', new BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new BufferAttribute(pCol, 3));
  world.add(new Points(pGeo, new PointsMaterial({ size: 0.09, map: dot, vertexColors: true, transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false, sizeAttenuation: true })));
  const runes = [];
  const NR = small ? 6 : 10;
  for (let i = 0; i < NR; i++) {
    const c = canvas(64, 64), x = c.getContext('2d'); x.font = 'bold 44px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ff4a3d'; x.shadowColor = '#ff4a3d'; x.shadowBlur = 10; x.fillText(rnd(GLYPHS), 32, 34);
    const s = new Sprite(new SpriteMaterial({ map: new CanvasTexture(c), transparent: true, opacity: 0.8, blending: AdditiveBlending, depthWrite: false }));
    const sz = 0.22 + Math.random() * 0.2; s.scale.set(sz, sz, 1); world.add(s);
    runes.push({ s, a: (i / NR) * 6.28 + Math.random(), r: 1.8 + Math.random() * 1.6, y: 0.6 + Math.random() * 2, sp: 0.15 + Math.random() * 0.2 });
  }

  /* --- creature --- */
  const mover = new Group(); world.add(mover);
  const cr = buildCreature(stage, planeSolid, planeWire); mover.add(cr.rig);
  const shadow = shadowMesh(0.95, 0.9); shadow.position.y = 0.02; world.add(shadow);
  const sweep = buildSweep(mover, cr, planeSolid, planeWire, { Y1: 2.5 });

  /* --- camera framing: mascot sits inside the spot element, scene fills the whole section --- */
  const target = new Vector3(0, 1.15, 0), ELEV = 0.2, FRAME_H = 3.9;
  function resize() {
    const r = stage.getBoundingClientRect(); if (!r.width || !r.height) return;
    const W = r.width, H = r.height; renderer.setSize(W, H, false); cam.aspect = W / H;
    let sx = W * 0.7, sy = H * 0.55, sh = H * 0.7;
    if (spotEl) { const s = spotEl.getBoundingClientRect(); if (s.height > 10) { sx = s.left - r.left + s.width / 2; sy = s.top - r.top + s.height / 2; sh = Math.min(s.height, s.width * 1.15); } }
    const d = (FRAME_H * H / sh) / (2 * Math.tan((cam.fov * Math.PI) / 360));
    cam.position.set(0, target.y + Math.sin(ELEV) * d, Math.cos(ELEV) * d); cam.lookAt(target);
    cam.setViewOffset(W, H, W / 2 - sx, H / 2 - sy, W, H);
    scene.fog.near = d * 0.9; scene.fog.far = d + 22;
    cam.far = d + 40; cam.updateProjectionMatrix();
    if (reduce) renderer.render(scene, cam);
  }
  new ResizeObserver(resize).observe(stage); if (spotEl) new ResizeObserver(resize).observe(spotEl); resize();

  /* --- terrain flow + wave --- */
  let waveT = -9;
  function terrainUpdate(t, energy) {
    const a = tPos.array, col = tCol.array, wr = (t - waveT) * 5.5, wOn = t - waveT < 4.2, fade = wOn ? 1 - (t - waveT) / 4.2 : 0, mx = mover.position.x;
    for (let i = 0, n = tPos.count; i < n; i++) {
      const x = base[i * 3], z = base[i * 3 + 2];
      const flat = Math.min(1, Math.max(0, (Math.hypot(x, z) - 1.8) / 3));
      let h = (Math.sin(x * 0.32 + t * 0.55) * Math.cos(z * 0.28 - t * 0.42) * 0.55 + Math.sin((x + z) * 0.6 - t * 0.9) * 0.16) * flat;
      let k = 0;
      if (wOn) { const dw = Math.hypot(x - mx, z) - wr; k = Math.exp(-dw * dw * 0.9) * fade; h += k * 0.45; }
      a[i * 3 + 1] = h - 0.02;
      const near = Math.min(1, Math.max(0.15, (8.5 - z) / 6)), gl = Math.min(1, (0.04 + (h + 0.6) * 0.12 + energy * 0.2) * near);
      const c0 = dim.r + (mid.r - dim.r) * gl, c1 = dim.g + (mid.g - dim.g) * gl, c2 = dim.b + (mid.b - dim.b) * gl;
      col[i * 3] = (c0 + (hot.r - c0) * k) * near; col[i * 3 + 1] = (c1 + (hot.g - c1) * k) * near; col[i * 3 + 2] = (c2 + (hot.b - c2) * k) * near;
    }
    tPos.needsUpdate = true; tCol.needsUpdate = true;
  }

  let t = 0, nextFx = 3.5;
  function frame(dt) {
    t += dt;
    // hop left <-> right, lean into the motion, kick the legs
    const ph = t * 1.7;
    const x = Math.sin(ph) * 0.55, air = Math.abs(Math.cos(ph)), hop = Math.pow(air, 1.6) * 0.32;
    mover.position.set(x, hop, 0);
    const land = Math.max(0, 1 - air * 6);
    cr.rig.scale.set(1 + land * 0.06, 1 - land * 0.08, 1 + land * 0.06);
    cr.rig.rotation.z = -Math.cos(ph) * 0.24;
    cr.rig.rotation.x = -0.05 + Math.sin(ph * 2) * 0.04;
    mover.rotation.y = Math.sin(t * 0.33) * 0.55 + Math.cos(ph) * 0.12;
    for (const L of cr.legs) {
      const kick = Math.sin(t * 9 + (L.s > 0 ? 0 : Math.PI));
      L.hip.rotation.x = -0.15 + kick * 0.55 * (0.45 + air * 0.55);
      L.hip.rotation.z = L.s * (0.08 + Math.max(0, kick) * 0.12);
    }
    cr.animate(t, dt, { facing: -mover.rotation.y, title: 'rar86g :: realm.ts', earBase: 0.42 + land * 0.18 });
    shadow.position.x = x; const ss = 1 - hop * 0.9; shadow.scale.set(ss, ss, 1); shadow.material.opacity = 0.9 - hop;

    // environment
    rune.rotation.z = t * 0.12;
    halo.material.opacity = 0.3 + Math.sin(t * 1.3) * 0.06;
    for (let i = 0; i < NP; i++) { const s = pSeed[i]; s.y += s.v * dt; if (s.y > 5) s.y = 0; s.a += s.w * dt;
      pPos[i * 3] = Math.cos(s.a) * s.r; pPos[i * 3 + 1] = s.y; pPos[i * 3 + 2] = Math.sin(s.a) * s.r - 1; }
    pGeo.attributes.position.needsUpdate = true;
    for (const r of runes) { r.a += r.sp * dt; r.s.position.set(Math.cos(r.a) * r.r, r.y + Math.sin(t * 1.1 + r.a * 3) * 0.15, Math.sin(r.a) * r.r - 0.5); r.s.material.opacity = 0.45 + Math.sin(t * 2 + r.a) * 0.3; }

    // wireframe flow every few seconds: terrain wave + creature sweep
    if (!sweep.active && t > nextFx) { sweep.start(); waveT = t; }
    let energy = 0;
    if (sweep.active) { energy = sweep.update(dt, hop); if (!sweep.active) nextFx = t + 6 + Math.random() * 5; }
    terrainUpdate(t, energy);
    renderer.render(scene, cam);
  }
  runLoop(stage, frame, reduce, () => { cr.animate(0, 0, { typing: false }); frame(0); });
  stage.addEventListener('mascot:fx', () => { nextFx = t; });
}

function init(stage) { return (stage.dataset.mascot === 'realm' ? initRealm : initCard)(stage); }
window.RAR86GMascot = { init };
