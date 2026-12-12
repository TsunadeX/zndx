/* Lazy loader for the "More soon." 3D mascot: loads the Three.js bundle only when the block gets close. */
(() => {
  const stage = document.querySelector('[data-mascot]');
  if (!stage) return;
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  if (!gl || !('IntersectionObserver' in window)) { stage.classList.add('mascot--off'); return; }
  const me = document.currentScript && document.currentScript.src;
  const v = me && me.includes('?') ? me.slice(me.indexOf('?')) : '';
  let started = false;
  const io = new IntersectionObserver(es => {
    if (started || !es.some(e => e.isIntersecting)) return;
    started = true; io.disconnect();
    const s = document.createElement('script');
    s.src = 'assets/js/mascot-3d.js' + v; s.async = true;
    s.onload = () => { try { window.RAR86GMascot.init(stage); } catch (e) { stage.classList.add('mascot--off'); } };
    s.onerror = () => stage.classList.add('mascot--off');
    document.body.appendChild(s);
  }, { rootMargin: '600px 0px' });
  io.observe(stage);
})();
