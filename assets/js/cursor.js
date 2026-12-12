/* RAR86G — custom cursor: angular reticle that locks onto targets, red trail.
   Only for real mice (hover + fine pointer). Touch devices keep native behaviour. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const html = document.documentElement;

  const el = document.createElement('div');
  el.className = 'cur'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="cur__ret"><i></i><i></i><i></i><i></i></div><div class="cur__dot"></div><div class="cur__label"></div>';
  const trail = document.createElement('canvas'); trail.className = 'cur__trail'; trail.setAttribute('aria-hidden', 'true');
  document.body.append(trail, el);
  const ret = el.querySelector('.cur__ret'), dot = el.querySelector('.cur__dot'), label = el.querySelector('.cur__label');
  const ctx = trail.getContext('2d');
  html.classList.add('has-cur');

  let dpr = 1;
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); trail.width = innerWidth * dpr; trail.height = innerHeight * dpr; }
  size(); addEventListener('resize', size);

  const S = { x: -100, y: -100, rx: -100, ry: -100, w: 26, h: 26, rw: 26, rh: 26, rot: 45, rrot: 45, target: null, mode: '', seen: false };
  const pts = [];
  const TARGETS = 'a,button,[role=button],label,select,summary,input[type=checkbox],input[type=radio],[data-cursor],.card,.dl__item,.pillar';
  const TEXT = 'input:not([type=checkbox]):not([type=radio]):not([type=button]),textarea,[contenteditable=true]';

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    S.x = e.clientX; S.y = e.clientY;
    if (!S.seen) { S.seen = true; S.rx = S.x; S.ry = S.y; el.classList.add('on'); }
    if (!reduce) pts.push({ x: S.x, y: S.y, t: performance.now() });
  }, { passive: true });
  document.addEventListener('pointerleave', () => { el.classList.remove('on'); S.seen = false; });
  addEventListener('blur', () => el.classList.remove('on'));
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') el.classList.add('down'); });
  addEventListener('pointerup', () => el.classList.remove('down'));

  document.addEventListener('pointerover', e => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const txt = t.closest(TEXT);
    const tgt = txt || t.closest(TARGETS);
    S.target = tgt;
    S.mode = txt ? 'text' : tgt ? 'hover' : '';
    const lab = tgt && (tgt.getAttribute('data-cursor') || '');
    label.textContent = lab; el.classList.toggle('labeled', !!lab);
    el.classList.toggle('text', S.mode === 'text');
    el.classList.toggle('hover', S.mode === 'hover');
  });

  function frame() {
    const now = performance.now();
    let tx = S.x, ty = S.y, tw = 26, th = 26, rot = 45;
    if (S.target && S.target.isConnected) {
      if (S.mode === 'text') { tw = 2; th = 22; rot = 0; }
      else {
        const r = S.target.getBoundingClientRect();
        // lock onto small targets (buttons, links); just grow on big ones (cards, rows)
        if (r.width < 340 && r.height < 90 && r.width > 0) { tx = r.left + r.width / 2; ty = r.top + r.height / 2; tw = r.width + 12; th = r.height + 12; rot = 0; }
        else { tw = 44; th = 44; rot = 0; }
      }
    }
    const k = reduce ? 1 : 0.22;
    S.rx += (tx - S.rx) * k; S.ry += (ty - S.ry) * k;
    S.rw += (tw - S.rw) * k; S.rh += (th - S.rh) * k;
    S.rrot += (rot - S.rrot) * k;
    ret.style.transform = `translate3d(${S.rx - S.rw / 2}px,${S.ry - S.rh / 2}px,0) rotate(${S.rrot}deg)`;
    ret.style.width = S.rw + 'px'; ret.style.height = S.rh + 'px';
    dot.style.transform = `translate3d(${S.x - 2}px,${S.y - 2}px,0)`;
    label.style.transform = `translate3d(${S.x + 18}px,${S.y + 16}px,0)`;

    // trail: short red streak that fades over ~180 ms
    if (!reduce) {
      while (pts.length && now - pts[0].t > 180) pts.shift();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (pts.length > 1) {
        for (let i = 1; i < pts.length; i++) {
          const a = 1 - (now - pts[i].t) / 180;
          ctx.strokeStyle = `rgba(255,74,61,${a * 0.85})`;
          ctx.lineWidth = 0.5 + a * 2;
          ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
