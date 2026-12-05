(() => {
  const player = document.querySelector('.training-slides-player');
  if (!player) return;

  const slides = [...player.querySelectorAll('.training-slide')];
  const stage = player.querySelector('.training-slides-stage');
  const controls = player.querySelector('.training-slides-controls');
  const previous = player.querySelector('[data-slide-prev]');
  const next = player.querySelector('[data-slide-next]');
  const counter = player.querySelector('.training-slides-count');
  const chooser = player.querySelector('#week1-slide-chooser');
  const fullscreen = player.querySelector('[data-slide-fullscreen]');
  const storageKey = 'training-slide:' + location.pathname;
  let current = 0;

  function show(index) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    stage.scrollTop = 0;
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    counter.value = `${current + 1} / ${slides.length}`;
    chooser.value = String(current + 1);
    try { localStorage.setItem(storageKey, String(current)); } catch {}
  }

  function showFragment() {
    const index = slides.findIndex(slide => '#' + slide.id === location.hash);
    if (index < 0) return false;
    show(index);
    return true;
  }

  let saved = 0;
  try { saved = Number.parseInt(localStorage.getItem(storageKey), 10) || 0; } catch {}
  if (!showFragment()) show(saved);
  controls.hidden = false;
  player.classList.add('is-playing');
  previous.addEventListener('click', () => {
    show(current - 1);
    if (previous.disabled) next.focus({preventScroll:true});
  });
  next.addEventListener('click', () => {
    show(current + 1);
    if (next.disabled) previous.focus({preventScroll:true});
  });
  chooser.addEventListener('change', () => show(Number(chooser.value) - 1));
  window.addEventListener('hashchange', showFragment);
  window.addEventListener('popstate', showFragment);

  player.addEventListener('keydown', event => {
    if (event.target.closest('select, a, input, textarea, [contenteditable]') ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const positions = {ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: slides.length - 1};
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    show(positions[event.key]);
    if (event.target.disabled) player.focus({preventScroll:true});
  });

  fullscreen.hidden = !document.fullscreenEnabled || !player.requestFullscreen;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === player) await document.exitFullscreen();
      else {
        await player.requestFullscreen();
        player.focus({preventScroll:true});
      }
    } catch {
      fullscreen.hidden = true;
      player.focus({preventScroll:true});
    }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement === player ? '退出全屏' : '全屏授课';
  });

  player.addEventListener('click', async event => {
    const link = event.target.closest('.training-slide a[href^="#"]');
    if (!link || document.fullscreenElement !== player || event.defaultPrevented ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation();
    await document.exitFullscreen();
    // Reuse the site's ordinary anchor and disclosure navigation after exiting.
    link.click();
  }, {capture: true});
})();
