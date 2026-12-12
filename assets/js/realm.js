/* "Welcome to the RAR86G realm" title: white outline lettering with light running along the outlines, continuously.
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

  let W = 0, H = 0, dpr = 1, L = null;
  function layout() {
    dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
    W = cv.parentElement.clientWidth;
    const f = Math.min(W * 0.145, 96);
    ctx.font = `700 ${f}px ${FONT}`;
    const w1 = ctx.measureText('WELCOME TO').width;
    const s = Math.min(1, (W - 6) / w1), f1 = f * s;
    const lw = Math.min(W - 6, f1 * 6.4), lh = lw * 82 / 388;
    const f3 = f1 * 1.32;
    const y1 = f1 * 0.86, ly = y1 + f1 * 0.3, y3 = ly + lh + f1 * 0.22 + f3 * 0.8;
    H = Math.ceil(y3 + f3 * 0.12);
    L = { f1, f3, y1, ly, lw, lh, y3 };
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
  }
  function outline(lineW) {
    ctx.textBaseline = 'alphabetic';
    const txt = (t, f, y) => { ctx.font = `700 ${f}px ${FONT}`; ctx.lineWidth = lineW; ctx.strokeText(t, 2, y); };
    txt('WELCOME TO', L.f1, L.y1);
    if (logo) { ctx.save(); const s = L.lw / 388; ctx.translate(2 + 4 * s, L.ly + 4 * s); ctx.scale(s, s); ctx.lineWidth = lineW / s;
      const d = ctx.getLineDash(); if (d.length) { ctx.setLineDash(d.map(v => v / s)); ctx.lineDashOffset /= s; } ctx.stroke(logo); ctx.restore(); }
    else txt('RAR86G', L.lh * 1.1, L.ly + L.lh);
    txt('REALM', L.f3, L.y3);
  }

  const t0 = performance.now();
  function frame(now) {
    const t = (now - t0) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
    const u = L.f1;
    // steady base outline
    ctx.setLineDash([]); ctx.strokeStyle = 'rgba(242,242,243,.32)'; outline(1.2);
    // long bright runners
    ctx.setLineDash([u * 0.9, u * 1.7]); ctx.lineDashOffset = -t * u * 1.6;
    ctx.shadowColor = 'rgba(255,255,255,.85)'; ctx.shadowBlur = 8;
    ctx.strokeStyle = '#ffffff'; outline(2);
    // short counter-running sparks
    ctx.setLineDash([u * 0.18, u * 1.25]); ctx.lineDashOffset = t * u * 2.4;
    ctx.shadowBlur = 4; ctx.strokeStyle = 'rgba(255,255,255,.75)'; outline(1.4);
    ctx.shadowBlur = 0; ctx.setLineDash([]);
  }

  let visible = false, raf = 0;
  function loop(now) { raf = requestAnimationFrame(loop); frame(now); }
  function setRun() { cancelAnimationFrame(raf); if (visible && !reduce && !document.hidden) raf = requestAnimationFrame(loop); }
  const start = () => {
    layout(); frame(performance.now());
    cv.classList.add('on');
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; setRun(); }, { rootMargin: '60px' }).observe(cv);
    document.addEventListener('visibilitychange', setRun);
    let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (cv.parentElement.clientWidth !== W) { layout(); frame(performance.now()); } }, 120); }).observe(cv.parentElement);
  };
  const fontReady = document.fonts?.load ? Promise.all([document.fonts.load(`700 40px "Chakra Petch"`), document.fonts.ready]).catch(() => {}) : Promise.resolve();
  Promise.race([fontReady, new Promise(r => setTimeout(r, 2500))]).then(start);
})();
