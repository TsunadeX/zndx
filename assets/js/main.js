/* RAR86G — interactions. No dependencies, works from file:// too. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- NAV ---------- */
  const nav = $('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const setMenu = o => { nav.classList.toggle('open', o); document.documentElement.classList.toggle('menu-open', o); };
    $('.nav__toggle')?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    $$('.nav__links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    // active link by section
    const secs = $$('[data-nav]');
    if (secs.length) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) $$('.nav__links a[href^="#"]').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      }), { rootMargin: '-45% 0px -50% 0px' });
      secs.forEach(s => io.observe(s));
    }
  }

  /* ---------- INTRO: draw logo outlines ---------- */
  const intro = $('.intro');
  if (intro) {
    // stagger each outline left → right
    const strokes = $$('.intro__logo .stroke');
    strokes.forEach(p => {
      const x = parseFloat(p.getAttribute('d').slice(1));
      p.style.animationDelay = (0.25 + (x / 380) * 0.9).toFixed(2) + 's';
    });
    const start = () => {
      intro.classList.add('play');
      setTimeout(() => { intro.classList.add('drawn'); document.body.classList.remove('is-loading'); }, reduce ? 0 : 2400);
    };
    if (document.fonts?.ready) document.fonts.ready.then(() => requestAnimationFrame(start)); else start();
    setTimeout(() => document.body.classList.remove('is-loading'), 4000); // safety
  }

  /* ---------- BLACK VOID canvas ---------- */
  function voidField(canvas, opts = {}) {
    const ctx = canvas.getContext('2d');
    const small = innerWidth < 760;
    const N = opts.count ?? (small ? 650 : 1500);
    let W, H, dpr, cx, cy, R, ps = [], running = false, t = 0;
    let mx = 0, my = 0, tx = 0, ty = 0;
    let energy = 0; // 0..1 driven by scroll
    const tilt = opts.tilt ?? 0.32;

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(W, H) * (opts.scale ?? 0.11);
      ctx.fillStyle = '#030303'; ctx.fillRect(0, 0, W, H);
    }
    function spawn(p, fresh) {
      p.r = R * (1.25 + Math.random() * (fresh ? 6 : 4.5) * (0.4 + Math.random() * 0.6));
      p.a = Math.random() * Math.PI * 2;
      p.z = (Math.random() - 0.5) * R * 0.35;      // thickness of disk
      p.red = Math.random() < 0.09;
      p.s = 0.4 + Math.random() * 1.1;
      p.px = null; p.py = null;
      return p;
    }

    function proj(p) {
      return [cx + Math.cos(p.a) * p.r, cy + Math.sin(p.a) * p.r * tilt + p.z * (p.r / (R * 4))];
    }
    function drawParticle(p) {
      const [x, y] = proj(p);
      const near = clamp(1 - (p.r - R) / (R * 5), 0, 1);
      const alpha = 0.12 + near * 0.75;
      ctx.strokeStyle = p.red ? `rgba(255,74,61,${alpha})` : `rgba(242,239,232,${alpha * 0.85})`;
      ctx.lineWidth = p.s * (0.6 + near);
      ctx.beginPath();
      ctx.moveTo(p.px ?? x, p.py ?? y); ctx.lineTo(x + 0.01, y);
      ctx.stroke();
      p.px = x; p.py = y;
    }
    function frame() {
      if (!running) return;
      t += 1;
      tx += (mx - tx) * 0.04; ty += (my - ty) * 0.04;
      cx = W * (W > 1000 ? (opts.cxr ?? 0.5) : 0.5) + tx * 30; cy = H / 2 + ty * 20;
      // trails
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(3,3,3,${0.22 - energy * 0.1})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      const speed = 1 + energy * 2.2;
      const back = [], front = [];
      for (const p of ps) {
        p.a += (0.9 / Math.pow(p.r / R, 1.5)) * 0.02 * speed;
        p.r -= (0.06 + (R * 1.6) / p.r * 0.12) * speed * (R / 80);
        if (p.r < R * 1.05) spawn(p);
        (Math.sin(p.a) < 0 ? back : front).push(p);
      }
      back.forEach(drawParticle);
      // event horizon
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.9);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.42, 'rgba(0,0,0,1)');
      g.addColorStop(0.5, `rgba(255,120,90,${0.10 + energy * 0.15})`);
      g.addColorStop(0.56, 'rgba(242,239,232,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.98, 0, Math.PI * 2); ctx.fill();
      // photon ring
      ctx.strokeStyle = `rgba(242,239,232,${0.35 + 0.15 * Math.sin(t / 40)})`;
      ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R * 1.02, 0, Math.PI * 2); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      front.forEach(drawParticle);
      requestAnimationFrame(frame);
    }
    resize(); addEventListener('resize', resize);
    for (let i = 0; i < N; i++) ps.push(spawn({}, true));
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; requestAnimationFrame(frame); }
      else if (!e.isIntersecting) running = false;
    }).observe(canvas);
    return { set energy(v) { energy = v; } };
  }

  const voidCanvas = $('#void');
  const field = voidCanvas && !reduce ? voidField(voidCanvas, { cxr: 0.68, scale: 0.13 }) : null;
  const headCanvas = $('#void-head');
  if (headCanvas && !reduce) voidField(headCanvas, { count: innerWidth < 760 ? 350 : 800, scale: 0.09, cxr: 0.74 });

  /* ---------- ABOUT: word-by-word reveal tied to scroll ---------- */
  const about = $('.about'), aboutText = $('.about__text');
  let words = [];
  if (aboutText) {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.append(part);
            else { const s = document.createElement('span'); s.className = 'w' + (node.classList?.contains('red') ? ' red' : ''); s.textContent = part; frag.append(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(aboutText);
    words = $$('.w', aboutText);
  }

  /* ---------- PROJECTS: horizontal scroll ---------- */
  const proj = $('.projects'), track = $('.projects__track'), bar = $('.projects__bar i'), counter = $('.projects__count b');
  const cards = track ? $$('.card:not(.card--end)', track) : [];
  function sizeProjects() {
    if (!proj) return;
    const dist = track.scrollWidth - innerWidth;
    proj.style.height = (innerHeight + Math.max(0, dist)) + 'px';
  }
  sizeProjects(); addEventListener('resize', sizeProjects);
  addEventListener('load', sizeProjects);

  /* ---------- scroll loop ---------- */
  let ticking = false;
  function update() {
    ticking = false;
    const vh = innerHeight;
    if (about) {
      const r = about.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh), 0, 1);
      const shown = Math.floor(clamp(p / 0.7, 0, 1) * (words.length + 1));
      words.forEach((w, i) => w.classList.toggle('on', i < shown));
      $('.about__meta')?.classList.toggle('on', p > 0.72);
      const pi = $('.about__progress i'); if (pi) pi.style.height = (p * 100) + '%';
      if (field) field.energy = p;
    }
    if (proj) {
      const r = proj.getBoundingClientRect();
      const dist = track.scrollWidth - innerWidth;
      const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      if (bar) bar.style.width = (p * 100) + '%';
      if (counter) counter.textContent = String(clamp(Math.round(p * (cards.length - 1)) + 1, 1, cards.length)).padStart(2, '0');
      // subtle skew/parallax of card visuals
      cards.forEach(c => {
        const cr = c.getBoundingClientRect();
        const off = (cr.left + cr.width / 2 - innerWidth / 2) / innerWidth;
        c.style.transform = `translateY(${Math.abs(off) * 40}px)`;
      });
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); update();

  /* ---------- generic reveals ---------- */
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); rio.unobserve(e.target); } }), { threshold: 0.15 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (el.dataset.delay || 0) + 's'; rio.observe(el); });

  /* pillar spotlight */
  $$('.pillar').forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------- DOWNLOADS filters ---------- */
  $$('.dl__filters button').forEach(b => b.addEventListener('click', () => {
    $$('.dl__filters button').forEach(x => x.classList.toggle('active', x === b));
    const f = b.dataset.filter;
    $$('.dl__item').forEach(it => it.classList.toggle('hide', f !== 'all' && it.dataset.cat !== f));
  }));

  /* year */
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();

/* "will be deployed soon" dialog for unreleased downloads */
(() => {
  const dlg = document.querySelector('.soon'); if (!dlg) return;
  const name = dlg.querySelector('[data-soon-name]'), close = dlg.querySelector('[data-soon-close]');
  let last = null;
  const hide = () => { dlg.hidden = true; last?.focus(); };
  document.querySelectorAll('[data-soon]').forEach(b => b.addEventListener('click', () => {
    last = b; name.textContent = b.dataset.soon; dlg.hidden = false; close.focus();
  }));
  close.addEventListener('click', hide);
  dlg.addEventListener('click', e => { if (e.target === dlg) hide(); });
  dlg.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
})();
