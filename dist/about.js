(() => {
  const studio = document.querySelector('#studio');
  const film = studio.querySelector('.about-film');
  const toggle = studio.querySelector('.about-toggle');
  // The Work labels resize after fonts load, shifting a direct About link.
  if (location.hash === '#studio') {
    window.addEventListener('pageshow', event => {
      if (event.persisted) return;
      document.fonts.ready.then(() => requestAnimationFrame(() => {
        const offset = studio.getBoundingClientRect().top;
        if (location.hash === '#studio' && Math.abs(offset) < toggle.offsetHeight) {
          studio.scrollIntoView({behavior:'instant', block:'start'});
        }
      }));
    }, {once:true});
  }
  const progress = toggle.querySelector('circle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let pausedByVisitor = motion.matches;
  let visible = false;
  let frame = 0;

  function tick() {
    if (film.duration) {
      progress.style.strokeDashoffset = 100 - 100 * film.currentTime / film.duration;
    }
    if (!film.paused) frame = requestAnimationFrame(tick);
  }
  function showStatus() {
    const playing = !film.paused;
    toggle.classList.toggle('playing', playing);
    toggle.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
    cancelAnimationFrame(frame);
    tick();
  }
  function sync() {
    if (!visible || pausedByVisitor || document.hidden || document.querySelector('dialog[open]')) {
      film.pause();
    } else if (film.paused) {
      film.play().catch(showStatus);
    }
  }
  film.muted = true;
  film.addEventListener('play', showStatus);
  film.addEventListener('pause', showStatus);
  film.addEventListener('error', () => {toggle.hidden = true;});
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    pausedByVisitor = !film.paused;
    sync();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(film);
  const dialogs = new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(dialog => {
    dialogs.observe(dialog, {attributes:true, attributeFilter:['open']});
  });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => {
    if (motion.matches) {pausedByVisitor = true; sync();}
  });
})();
