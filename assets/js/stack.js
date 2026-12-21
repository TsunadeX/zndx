/* RAR86G — "My Stack" page: icons for the cards, category chips, card tilt,
   and the 3D scene (assets/js/stack-3d.js), loaded only when WebGL works. Without it: CSS 3D fallback. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hero = $('.stk-hero'), stage = $('[data-stack3d]'), flat = $('.stk-flat'), chips = $('[data-stk-chips]');
  if (!hero) return;
  const icons = window.RAR86GIcons || {};
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  // brand colours that are too dark on black fall back to the signal red
  const bright = hex => { const n = parseInt(hex, 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.22; };

  /* ---------- skills from the list (single source of truth) ---------- */
  const cards = $$('.stk-card');
  const skills = cards.map(li => {
    const ic = li.dataset.icon && icons[li.dataset.icon];
    const name = $('.stk-card__name', li).textContent.trim();
    const mono = li.dataset.mono || name.replace(/[^A-Za-z0-9#+]/g, '').slice(0, 2).toUpperCase();
    const box = $('.stk-card__icon', li);
    if (ic) { box.innerHTML = svg(ic.p); if (bright(ic.h)) li.style.setProperty('--brand', '#' + ic.h); }
    else { box.textContent = mono; box.classList.add('mono'); }
    return { name, mono, cat: li.closest('.stk-cat').dataset.cat, icon: ic ? { path: ic.p, hex: ic.h } : null, el: li };
  });
  const cats = $$('.stk-cat').map(c => c.dataset.cat);
  $('[data-stk-count]').textContent = String(skills.length).padStart(2, '0');
  $('[data-stk-cats]').textContent = String(cats.length).padStart(2, '0');
  if (!fine) $('[data-stk-hint]').textContent = 'Tap a tile · Swipe to spin';

  /* ---------- card tilt (mouse only) ---------- */
  if (fine) cards.forEach(li => {
    const inner = $('.stk-card__in', li);
    li.addEventListener('pointermove', e => {
      const r = inner.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inner.style.setProperty('--ry', ((x - 0.5) * 22).toFixed(1) + 'deg');
      inner.style.setProperty('--rx', ((0.5 - y) * 22).toFixed(1) + 'deg');
      inner.style.setProperty('--mx', (x * 100).toFixed(0) + '%'); inner.style.setProperty('--my', (y * 100).toFixed(0) + '%');
    });
    li.addEventListener('pointerleave', () => { inner.style.setProperty('--rx', '0deg'); inner.style.setProperty('--ry', '0deg'); });
  });

  /* ---------- chips ---------- */
  let api = null;
  cats.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.dataset.cat = c; b.textContent = c; chips.appendChild(b); });
  const setActive = cat => {
    $$('button', chips).forEach(b => { const on = b.dataset.cat === (cat || ''); b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    $$('.stk-cat').forEach(c => c.classList.toggle('dim', !!cat && c.dataset.cat !== cat));
    $$('i', flat).forEach(i => i.classList.toggle('dim', !!cat && i.dataset.cat !== cat));
  };
  chips.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    setActive(b.dataset.cat); api && api.focus(b.dataset.cat);
  });
  setActive('');
  stage.addEventListener('stack:select', e => setActive(e.detail.cat || ''));
  stage.addEventListener('stack:hover', e => {
    cards.forEach(li => li.classList.toggle('hot', !!e.detail && $('.stk-card__name', li).textContent.trim() === e.detail.name));
  });

  /* ---------- fallback: CSS 3D tiles ---------- */
  function goFlat() {
    hero.classList.add('stk--flat');
    if (flat.childElementCount) return;
    skills.forEach((s, i) => {
      const t = document.createElement('i'); t.dataset.cat = s.cat; t.title = s.name;
      if (s.icon) t.innerHTML = svg(s.icon.path); else t.textContent = s.mono;
      t.style.setProperty('--d', (0.2 + i * 0.06).toFixed(2) + 's');
      t.style.setProperty('--fx', ((Math.random() - 0.5) * 600).toFixed(0) + 'px');
      t.style.setProperty('--fy', ((Math.random() - 0.5) * 400).toFixed(0) + 'px');
      flat.appendChild(t);
    });
  }

  /* ---------- 3D ---------- */
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  const me = document.currentScript && document.currentScript.src;
  const v = me && me.includes('?') ? me.slice(me.indexOf('?')) : '';
  const start = () => {
    hero.classList.add('in');
    if (!gl) return goFlat();
    const s = document.createElement('script');
    s.src = 'assets/js/stack-3d.js' + v; s.async = true;
    s.onload = () => {
      try { api = window.RAR86GStack.init(stage, skills.map(({ el, ...k }) => k)); window.__stack = api; }
      catch (err) { stage.innerHTML = ''; goFlat(); }
    };
    s.onerror = goFlat;
    document.body.appendChild(s);
  };
  // the tile textures use the page fonts: wait for them (but not forever)
  let done = false; const once = () => { if (!done) { done = true; start(); } };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(once);
  setTimeout(once, 2500);
})();
