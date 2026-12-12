/* RAR86G intro: galaxy + flowing topographic contours behind the logo, logo pulse */
(() => {
  const intro = document.querySelector('.intro');
  const cv = intro && intro.querySelector('.intro__space');
  if (!cv) return;
  const logo = intro.querySelector('.intro__logo');
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 760px)').matches;

  /* ---- 3D Perlin noise ---- */
  const P = new Uint8Array(512);
  { const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (a, b, t) => a + t * (b - a);
  const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
  function noise(x, y, z) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = fade(x), v = fade(y), w = fade(z);
    const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
    return lerp(lerp(lerp(grad(P[AA], x, y, z), grad(P[BA], x - 1, y, z), u), lerp(grad(P[AB], x, y - 1, z), grad(P[BB], x - 1, y - 1, z), u), v),
      lerp(lerp(grad(P[AA + 1], x, y, z - 1), grad(P[BA + 1], x - 1, y, z - 1), u), lerp(grad(P[AB + 1], x, y - 1, z - 1), grad(P[BB + 1], x - 1, y - 1, z - 1), u), v), w);
  }

  let W = 0, H = 0, dpr = 1, cell = 14, cols = 0, rows = 0, field, stars = [], dust = [];
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = intro.clientWidth; H = intro.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cell = small ? 16 : 14;
    cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
    field = new Float32Array(cols * rows);
    const n = Math.round((W * H) / (small ? 2600 : 3200));
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() ** 3 * 1.8 + 0.5, a: Math.random() * 0.6 + 0.35, s: Math.random() * 2 + 0.4, p: Math.random() * 6.28, red: Math.random() < 0.06 }));
    // spiral galaxy: logarithmic arms around the logo
    const m = small ? 1600 : 3200, R = Math.max(W, H) * 0.6;
    dust = Array.from({ length: m }, () => {
      const arm = (Math.random() * 3) | 0, t = Math.random() ** 0.7;
      return { arm, t, r: t * R, off: (Math.random() + Math.random() - 1) * (0.22 + t * 0.45), z: Math.random() ** 2 * 1.8 + 0.5, a: Math.random() * 0.6 + 0.25, red: Math.random() < 0.28 };
    });
  }

  const LEVELS = [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36];
  let bumpT = -9, t0 = performance.now(), born = null;

  function sampleField(t) {
    const sc = small ? 0.006 : 0.0042, cx = W / 2, cy = H / 2, z = t * 0.00009;
    const since = (t - bumpT) / 1000, wave = since < 2.6 ? since * Math.max(W, H) * 0.42 : -1;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * cell, y = j * cell;
      let v = noise(x * sc + z * 3, y * sc - z * 2, z) * 0.9 + noise(x * sc * 2.3, y * sc * 2.3, z * 1.7 + 9) * 0.3;
      if (wave > 0) { const d = Math.hypot(x - cx, (y - cy) * 1.3); const k = d - wave; v += Math.exp(-(k * k) / 5200) * 0.16 * (1 - since / 2.6); }
      field[j * cols + i] = v;
    }
  }
  function contours() {
    for (let L = 0; L < LEVELS.length; L++) {
      const lv = LEVELS[L];
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = field[j * cols + i], b = field[j * cols + i + 1], c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
        const idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (d > lv ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const x = i * cell, y = j * cell;
        const T = [x + cell * (lv - a) / (b - a), y], R = [x + cell, y + cell * (lv - b) / (c - b)],
          B = [x + cell * (lv - d) / (c - d), y + cell], Lf = [x, y + cell * (lv - a) / (d - a)];
        const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
        switch (idx) {
          case 1: case 14: seg(Lf, B); break; case 2: case 13: seg(B, R); break; case 3: case 12: seg(Lf, R); break;
          case 4: case 11: seg(T, R); break; case 6: case 9: seg(T, B); break; case 7: case 8: seg(Lf, T); break;
          case 5: seg(Lf, T); seg(B, R); break; case 10: seg(T, R); seg(Lf, B); break;
        }
      }
      ctx.strokeStyle = lv === 0 ? 'rgba(255,74,61,.55)' : `rgba(242,239,232,${0.22 - Math.abs(lv) * 0.25})`;
      ctx.lineWidth = lv === 0 ? 1.1 : 0.8;
      ctx.stroke();
    }
  }

  function frame(now) {
    const t = now - t0, age = born == null ? 0 : (now - born) / 1000;
    const appear = Math.min(1, age / 1.6);
    // topographic flow is strong for the first seconds, then settles into the background
    const topo = appear * (age < 4.5 ? 1 : Math.max(0.38, 1 - (age - 4.5) / 2.5 * 0.62));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;

    // nebula
    ctx.globalAlpha = appear;
    let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.55);
    g.addColorStop(0, 'rgba(242,239,232,.10)'); g.addColorStop(0.18, 'rgba(255,74,61,.09)'); g.addColorStop(0.45, 'rgba(120,20,14,.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // stars
    for (const s of stars) {
      const tw = 0.55 + 0.45 * Math.sin(t * 0.001 * s.s + s.p);
      ctx.globalAlpha = appear * s.a * tw;
      ctx.fillStyle = s.red ? '#FF4A3D' : '#F2EFE8';
      ctx.fillRect(s.x + Math.sin(t * 0.00005 + s.p) * 4, s.y, s.r, s.r);
    }

    // spiral galaxy dust (slow rotation, inner faster)
    ctx.globalCompositeOperation = 'lighter';
    const rot = t * 0.000035;
    for (const d of dust) {
      const ang = d.arm * 2.094 + Math.log(1 + d.t * 9) * 2.3 + d.off + rot * (1.6 - d.t);
      const x = cx + Math.cos(ang) * d.r, y = cy + Math.sin(ang) * d.r * 0.46;
      ctx.globalAlpha = appear * d.a * (1 - d.t * 0.7);
      ctx.fillStyle = d.red ? '#C8221B' : '#F2EFE8';
      ctx.fillRect(x, y, d.z, d.z);
    }
    ctx.globalCompositeOperation = 'source-over';

    // topographic contours
    if (topo > 0.01) {
      sampleField(t);
      ctx.globalAlpha = topo;
      contours();
    }
    // vignette keeps edges calm and the logo area clean
    ctx.globalAlpha = 1;
    g = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.1, cx, cy, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(3,3,3,.55)'); g.addColorStop(0.28, 'rgba(3,3,3,0)'); g.addColorStop(0.75, 'rgba(3,3,3,0)'); g.addColorStop(1, 'rgba(3,3,3,.9)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  // logo pulse every few seconds, sends a ripple through the contour lines
  let bumpTimer;
  function bump() {
    if (!visible || document.hidden) return schedule();
    logo.classList.remove('bump'); void logo.getBoundingClientRect(); logo.classList.add('bump');
    bumpT = performance.now() - t0;
    schedule();
  }
  function schedule() { clearTimeout(bumpTimer); bumpTimer = setTimeout(bump, 3800 + Math.random() * 4200); }

  let visible = true, raf = 0, last = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < 32) return; // ~30 fps is plenty for ambient motion
    last = now; frame(now);
  }
  function start() {
    if (born != null) return;
    born = performance.now();
    intro.classList.add('space');
    if (reduce) { born -= 10000; frame(performance.now()); return; }
    raf = requestAnimationFrame(loop);
    setTimeout(bump, 1900);
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (reduce || born == null) return;
    cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(loop);
  }).observe(intro);
  resize();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (reduce && born != null) frame(performance.now()); }, 150); });

  // begin once the outline drawing is done (main.js adds .drawn)
  if (intro.classList.contains('drawn')) start();
  else new MutationObserver((_, o) => { if (intro.classList.contains('drawn')) { o.disconnect(); start(); } }).observe(intro, { attributes: true, attributeFilter: ['class'] });
})();
