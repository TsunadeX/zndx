/* "Welcome to the RAR86G realm" title: letters filled with thick, flowing topographic contour lines.
   The RAR86G line uses the original logo path (taken from the intro SVG, geometry unchanged). */
(() => {
  const cv = document.querySelector('[data-realm-title]');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 760px)').matches;
  const logoD = document.querySelector('.intro__logo .fill')?.getAttribute('d') || document.querySelector('.footer__big path')?.getAttribute('d');
  const logo = logoD ? new Path2D(logoD) : null;
  const FONT = '"Chakra Petch", system-ui, sans-serif';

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

  let W = 0, H = 0, dpr = 1, cell = 7, cols = 0, rows = 0, field, L = null, mask = null;
  const LEVELS = []; for (let v = -0.66; v <= 0.66; v += 0.11) LEVELS.push(+v.toFixed(2));

  function layout() {
    dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
    W = cv.parentElement.clientWidth;
    const f = Math.min(W * 0.145, 96);
    ctx.font = `700 ${f}px ${FONT}`;
    const w1 = ctx.measureText('WELCOME TO').width;
    const s = Math.min(1, (W - 4) / w1), f1 = f * s;
    const lw = Math.min(W - 4, f1 * 6.4), lh = lw * 82 / 388;
    const f3 = f1 * 1.32;
    const y1 = f1 * 0.86, ly = y1 + f1 * 0.3, y3 = ly + lh + f1 * 0.22 + f3 * 0.8;
    H = Math.ceil(y3 + f3 * 0.12);
    L = { f1, f3, y1, ly, lw, lh, y3 };
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
    cell = small ? 8 : Math.max(6, Math.round(f1 / 12));
    cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
    field = new Float32Array(cols * rows);
    // letter mask, drawn once per layout
    mask = document.createElement('canvas'); mask.width = cv.width; mask.height = cv.height;
    const m = mask.getContext('2d'); m.setTransform(dpr, 0, 0, dpr, 0, 0); m.fillStyle = '#000'; glyphs('fill', m);
  }

  let pulseT = -9, t0 = performance.now();
  function sample(t) {
    const sc = 1 / (L.f1 * 1.6), z = t * 0.00016, since = (t - pulseT) / 1000, wave = since < 2.2 ? since * W * 0.7 : -1;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * cell, y = j * cell;
      let v = noise(x * sc + z * 2.2, y * sc * 1.2 - z * 1.4, z) * 0.95 + noise(x * sc * 2.6, y * sc * 2.6, z * 1.8 + 7) * 0.28;
      if (wave > 0) { const k = x - wave; v += Math.exp(-(k * k) / (L.f1 * L.f1 * 1.2)) * 0.22 * (1 - since / 2.2); }
      field[j * cols + i] = v;
    }
  }
  function contourPath(lv) {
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
  }
  function glyphs(mode, c = ctx) {
    // mode: 'fill' (mask) or 'stroke' (thin outline)
    c.textBaseline = 'alphabetic';
    const draw = (txt, f, y) => { c.font = `700 ${f}px ${FONT}`; mode === 'fill' ? c.fillText(txt, 1, y) : c.strokeText(txt, 1, y); };
    draw('WELCOME TO', L.f1, L.y1);
    if (logo) { c.save(); const s = L.lw / 388; c.translate(1 + 4 * s, L.ly + 4 * s); c.scale(s, s); mode === 'fill' ? c.fill(logo) : (c.lineWidth /= s, c.stroke(logo)); c.restore(); }
    else draw('RAR86G', L.lh * 1.1, L.ly + L.lh);
    draw('REALM', L.f3, L.y3);
  }

  function frame(now) {
    const t = now - t0, since = (t - pulseT) / 1000, flash = since < 0.9 ? 1 - since / 0.9 : 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    // base: light -> mid gray gradient
    const g = ctx.createLinearGradient(0, 0, W * 0.6, H);
    g.addColorStop(0, '#F2F2F3'); g.addColorStop(0.55, '#cfcfd3'); g.addColorStop(1, '#8e8e95');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // thick flowing contour bands
    sample(t);
    const thick = Math.max(2.2, L.f1 * 0.05), thin = Math.max(1.2, L.f1 * 0.022);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    LEVELS.forEach((lv, n) => {
      contourPath(lv);
      if (n % 3 === 1) { ctx.strokeStyle = flash ? `rgba(${90 + 150 * flash | 0},${90 + 150 * flash | 0},${98 + 150 * flash | 0},1)` : '#5a5a62'; ctx.lineWidth = thick * 0.8; }
      else { ctx.strokeStyle = '#0b0807'; ctx.lineWidth = n % 3 ? thin : thick; }
      ctx.stroke();
    });
    // cut to the letters
    ctx.globalCompositeOperation = 'destination-in';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(mask, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // crisp edge
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = `rgba(242,239,232,${0.35 + flash * 0.5})`; ctx.lineWidth = 1; glyphs('stroke');
  }

  let visible = false, raf = 0, last = 0, pulseTimer;
  function loop(now) { raf = requestAnimationFrame(loop); if (now - last < 33) return; last = now; frame(now); }
  function pulse() { if (visible && !document.hidden) pulseT = performance.now() - t0; pulseTimer = setTimeout(pulse, 5200 + Math.random() * 3800); }
  function setRun() { cancelAnimationFrame(raf); if (visible && !reduce && !document.hidden) raf = requestAnimationFrame(loop); }

  const start = () => {
    layout(); frame(performance.now());
    cv.classList.add('on');
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; setRun(); }, { rootMargin: '60px' }).observe(cv);
    document.addEventListener('visibilitychange', setRun);
    if (!reduce) setTimeout(pulse, 2500);
    let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const w = cv.parentElement.clientWidth; if (w !== W) { layout(); frame(performance.now()); } }, 120); }).observe(cv.parentElement);
  };
  const fontReady = document.fonts?.load ? Promise.all([document.fonts.load(`700 40px "Chakra Petch"`), document.fonts.ready]).catch(() => {}) : Promise.resolve();
  Promise.race([fontReady, new Promise(r => setTimeout(r, 2500))]).then(start);
})();
