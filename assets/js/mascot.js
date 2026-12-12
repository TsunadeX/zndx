/* Lazy loader for the 3D mascots ([data-mascot]): loads the Three.js bundle only when a stage gets close. */
(() => {
  const stages = [...document.querySelectorAll('[data-mascot]')];
  if (!stages.length) return;
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  const off = () => stages.forEach(s => s.classList.add('mascot--off'));
  if (!gl || !('IntersectionObserver' in window)) return off();
  const me = document.currentScript && document.currentScript.src;
  const v = me && me.includes('?') ? me.slice(me.indexOf('?')) : '';
  let lib = null;
  const load = () => lib || (lib = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'assets/js/mascot-3d.js' + v; s.async = true;
    s.onload = () => window.RAR86GMascot ? res(window.RAR86GMascot) : rej(); s.onerror = rej;
    document.body.appendChild(s);
  }));
  const go = () => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      load().then(M => { try { M.init(e.target); } catch (err) { e.target.classList.add('mascot--off'); } }, () => e.target.classList.add('mascot--off'));
    }), { rootMargin: '400px 0px' });
    stages.forEach(s => io.observe(s));
  };
  // let the intro animation finish first
  if (document.readyState === 'complete') setTimeout(go, 1200); else addEventListener('load', () => setTimeout(go, 1200));
})();
