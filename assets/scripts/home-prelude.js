// Opening architectural prelude for index.html: quiet pacing, zero no-JS dependency, instant skip.
(() => {
  const root = document.documentElement;
  const prelude = document.getElementById('atlas-prelude');
  if (!prelude) return;

  const skipButton = prelude.querySelector('.atlas-prelude-skip');
  const replayButton = document.querySelector('.atlas-replay');
  const progressBar = prelude.querySelector('.prelude-progress-bar');
  const scales = [...prelude.querySelectorAll('.prelude-scale')];
  const shellParts = ['.collection-header', '.home-shell', '.collection-footer']
    .map(selector => document.querySelector(selector))
    .filter(Boolean);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const HOLD_MS = 5800;
  const LEAVE_MS = 920;
  const SCALE_TIMES = [950, 1520, 2090, 2660, 3230];

  const timers = new Set();
  let running = false;
  let leaving = false;
  let isReplayRun = false;
  let cleanupListeners = null;

  function canRunMotion() {
    return !reduced.matches && !root.classList.contains('home-motion-off');
  }

  function clearTimers() {
    timers.forEach(id => clearTimeout(id));
    timers.clear();
  }

  function after(ms, callback) {
    const id = setTimeout(() => {
      timers.delete(id);
      callback();
    }, ms);
    timers.add(id);
    return id;
  }

  function syncReplayVisibility() {
    if (!replayButton) return;
    replayButton.hidden = !canRunMotion();
  }

  function setShellInert(state) {
    shellParts.forEach(node => {
      node.inert = state;
    });
  }

  function resetAnimationState() {
    scales.forEach(node => node.classList.remove('is-lit'));
    prelude.classList.remove('is-animating');
    progressBar?.classList.remove('is-running');
    void prelude.offsetWidth;
  }

  function finishCleanup() {
    root.classList.remove('is-prelude-leaving');
    prelude.setAttribute('aria-hidden', 'true');
    resetAnimationState();
    leaving = false;
  }

  function unfold({ immediate = false, returnFocus = false } = {}) {
    if (!running && !root.classList.contains('is-prelude-active')) return;
    running = false;
    clearTimers();
    if (cleanupListeners) {
      cleanupListeners();
      cleanupListeners = null;
    }

    try { sessionStorage.setItem('portfolio:prelude-seen', '1'); } catch {}

    setShellInert(false);
    root.classList.remove('is-prelude-active');
    if (immediate || !canRunMotion()) {
      finishCleanup();
      window.dispatchEvent(new CustomEvent('portfolio:prelude-unfold', { detail: { replay: isReplayRun, immediate: true } }));
      if (returnFocus) replayButton?.focus({ preventScroll: true });
      return;
    }

    leaving = true;
    root.classList.add('is-prelude-leaving');
    window.dispatchEvent(new CustomEvent('portfolio:prelude-unfold', { detail: { replay: isReplayRun, immediate: false } }));

    after(LEAVE_MS, () => {
      finishCleanup();
      if (returnFocus) replayButton?.focus({ preventScroll: true });
    });
  }

  function bindSkipListeners() {
    const onKeyDown = event => {
      if (event.key === 'Escape' || event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
        if (event.key === ' ' && document.activeElement === skipButton) return;
        event.preventDefault();
        unfold({ returnFocus: event.key === 'Escape' && isReplayRun });
      }
    };
    const onWheel = event => {
      if (Math.abs(event.deltaY) > 2 || Math.abs(event.deltaX) > 2) unfold();
    };
    const onTouchMove = () => unfold();
    const onPreludeClick = event => {
      if (event.target.closest('button, a')) return;
      unfold();
    };
    const onSkipClick = event => {
      event.stopPropagation();
      unfold({ returnFocus: isReplayRun && event.detail === 0 });
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    prelude.addEventListener('click', onPreludeClick);
    skipButton?.addEventListener('click', onSkipClick);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouchMove);
      prelude.removeEventListener('click', onPreludeClick);
      skipButton?.removeEventListener('click', onSkipClick);
    };
  }

  function startSequence({ replay = false } = {}) {
    if (!canRunMotion()) {
      unfold({ immediate: true });
      return;
    }
    clearTimers();
    if (cleanupListeners) {
      cleanupListeners();
      cleanupListeners = null;
    }

    isReplayRun = replay;
    running = true;
    leaving = false;
    setShellInert(true);
    root.classList.remove('is-prelude-leaving');
    root.classList.add('is-prelude-active');
    prelude.setAttribute('aria-hidden', 'false');
    prelude.style.setProperty('--prelude-duration', HOLD_MS + 'ms');

    if (replay) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      window.dispatchEvent(new CustomEvent('portfolio:prelude-start'));
    }

    resetAnimationState();
    prelude.classList.add('is-animating');
    progressBar?.classList.add('is-running');

    SCALE_TIMES.forEach((delay, stepIndex) => {
      after(delay, () => {
        scales.forEach(node => {
          if (Number(node.dataset.scale) === stepIndex) node.classList.add('is-lit');
        });
      });
    });

    cleanupListeners = bindSkipListeners();
    if (replay) {
      after(80, () => skipButton?.focus({ preventScroll: true }));
    }

    after(HOLD_MS, () => unfold());
  }

  syncReplayVisibility();

  replayButton?.addEventListener('click', () => {
    if (!canRunMotion()) return;
    startSequence({ replay: true });
  });

  document.addEventListener('portfolio:motionchange', () => {
    syncReplayVisibility();
    if (!canRunMotion() && (running || leaving)) {
      unfold({ immediate: true });
    }
  });

  reduced.addEventListener('change', () => {
    syncReplayVisibility();
    if (reduced.matches && (running || leaving)) {
      unfold({ immediate: true });
    }
  });

  if (root.classList.contains('is-prelude-active')) {
    if (!canRunMotion()) {
      unfold({ immediate: true });
    } else if (document.hidden) {
      prelude.setAttribute('aria-hidden', 'false');
      const onVisible = () => {
        if (!document.hidden && root.classList.contains('is-prelude-active') && !running) {
          document.removeEventListener('visibilitychange', onVisible);
          startSequence({ replay: false });
        }
      };
      document.addEventListener('visibilitychange', onVisible);
      cleanupListeners = bindSkipListeners();
    } else {
      startSequence({ replay: false });
    }
  } else {
    prelude.setAttribute('aria-hidden', 'true');
    resetAnimationState();
  }
})();
