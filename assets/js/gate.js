/* Download dialog: vendor + Beta Tester Pass.
   The download link is stored encrypted (AES-GCM, key derived from the pass), see tools/lock-download.mjs. */
(() => {
  const dlg = document.querySelector('.gate'), open = document.querySelector('[data-lock]');
  if (!dlg || !open) return;
  const $ = s => dlg.querySelector(s);
  const form = $('form'), pass = $('#gatePass'), msg = $('.gate__msg'), go = $('.gate__go');
  const combo = $('.gate__combo'), list = $('.gate__list'), opts = [...list.children];
  let vendor = 0, active = 0, busy = false;

  /* ---------- vendor combobox ---------- */
  const isOpen = () => !list.hidden;
  function mark(i) {
    active = (i + opts.length) % opts.length;
    opts.forEach((o, j) => o.classList.toggle('on', j === active));
    combo.setAttribute('aria-activedescendant', opts[active].id);
  }
  function drop(on) {
    list.hidden = !on; combo.setAttribute('aria-expanded', on);
    if (on) mark(vendor); else combo.removeAttribute('aria-activedescendant');
  }
  function choose(i) {
    vendor = i; drop(false);
    opts.forEach((o, j) => o.setAttribute('aria-selected', j === i));
    combo.firstElementChild.textContent = opts[i].textContent;
    const steam = opts[i].dataset.vendor === 'steam';
    pass.disabled = go.disabled = steam;
    say(steam ? 'Not available on Steam yet. Choose Rar86g to download.' : '');
  }
  combo.addEventListener('click', () => drop(!isOpen()));
  combo.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen()) drop(true); else mark(active + (e.key === 'ArrowDown' ? 1 : -1));
    } else if ((e.key === 'Enter' || e.key === ' ') && isOpen()) { e.preventDefault(); choose(active); }
    else if (e.key === 'Tab') drop(false);
  });
  opts.forEach((o, i) => { o.addEventListener('click', () => { choose(i); combo.focus(); }); o.addEventListener('pointermove', () => mark(i)); });

  /* ---------- dialog ---------- */
  function say(text, bad) { msg.textContent = text; msg.classList.toggle('bad', !!bad); pass.setAttribute('aria-invalid', !!bad); }
  function show() { dlg.hidden = false; pass.value = ''; choose(0); pass.focus(); }
  function hide() { dlg.hidden = true; drop(false); open.focus(); }
  open.addEventListener('click', show);
  $('[data-gate-close]').addEventListener('click', hide);
  dlg.addEventListener('pointerdown', e => { if (e.target === dlg) hide(); else if (isOpen() && !e.target.closest('.gate__vendor')) drop(false); });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (isOpen()) drop(false); else hide(); return; }
    if (e.key !== 'Tab') return;
    const f = [...dlg.querySelectorAll('button,input')].filter(x => !x.disabled), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- unlock ---------- */
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function unlock(word) {
    const [salt, iv, data] = open.dataset.lock.split('.').map(bytes), c = crypto.subtle;
    const base = await c.importKey('raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveKey']);
    const key = await c.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return new TextDecoder().decode(await c.decrypt({ name: 'AES-GCM', iv }, key, data));
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy || go.disabled) return;
    const word = pass.value.trim();
    if (!word) { say('Enter your Beta Tester Pass.', true); pass.focus(); return; }
    if (!window.crypto || !crypto.subtle) { say('Open this page over https to download.', true); return; }
    busy = true; say('Checking…');
    try { const url = await unlock(word); say('Pass accepted. Your download starts now.'); location.href = url; }
    catch { say('That pass is not valid. Check upper and lower case.', true); pass.select(); }
    busy = false;
  });
})();
