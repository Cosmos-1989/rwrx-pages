// Native fragment scrolling can fire after site.js has opened the popover.
// Wait for the destination to settle, then use the same pinned view as a tap.
(() => {
  let pending = 0;
  const cancel = () => { pending++; };
  function restore() {
    const id = document.getElementById(location.hash.slice(1))?.dataset.glossId;
    const token = ++pending;
    if (!id) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (token !== pending) return;
      const anchor = document.getElementById(id);
      const rect = anchor?.getBoundingClientRect();
      if (!rect || rect.bottom < 0 || rect.top > innerHeight) return;
      const mark = Array.from(document.querySelectorAll('.classical-mark[data-glosses]'))
        .find(el => JSON.parse(el.dataset.glosses).some(row => row.id === id));
      if (mark && mark.getAttribute('aria-expanded') !== 'true') {
        mark.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, detail: 1}));
      }
    }));
  }
  for (const evt of ['keydown', 'pointerdown', 'wheel', 'touchstart']) {
    window.addEventListener(evt, cancel, {passive: true});
  }
  window.addEventListener('pageshow', restore);
  window.addEventListener('hashchange', restore);
})();
