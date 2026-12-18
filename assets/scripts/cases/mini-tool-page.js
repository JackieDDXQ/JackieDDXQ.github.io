// Interactive screen selector, hover sync, and progressive entrances for mini-tool case pages.
(() => {
  const tabs = document.querySelector('[data-screen-tabs]');
  const items = [...document.querySelectorAll('[data-screen-id]')];
  const buttons = tabs ? [...tabs.querySelectorAll('button[data-screen-target]')] : [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pulseTimer = 0;

  if (tabs && items.length > 0) {
    tabs.hidden = false;

    function syncHoveredTab(hoveredId) {
      buttons.forEach((btn) => {
        btn.classList.toggle('is-hovered', !!hoveredId && btn.dataset.screenTarget === hoveredId);
      });
    }

    function select(id, shouldScroll) {
      clearTimeout(pulseTimer);
      buttons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.screenTarget === id));
      });
      items.forEach((item) => {
        const match = item.dataset.screenId === id;
        item.classList.toggle('is-highlighted', match);
        item.classList.remove('is-just-selected');
        if (match && shouldScroll) {
          void item.offsetWidth;
          item.classList.add('is-just-selected');
          item.scrollIntoView({
            behavior: reduced.matches ? 'auto' : 'smooth',
            block: 'nearest',
            inline: 'nearest'
          });
        }
      });
      if (shouldScroll) {
        pulseTimer = window.setTimeout(() => {
          items.forEach((item) => item.classList.remove('is-just-selected'));
        }, 1100);
      }
    }

    tabs.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-screen-target]');
      if (!button) return;
      select(button.dataset.screenTarget, true);
    });

    items.forEach((item) => {
      const id = item.dataset.screenId;
      item.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') syncHoveredTab(id);
      });
      item.addEventListener('pointerleave', (event) => {
        if (event.pointerType === 'mouse') syncHoveredTab(null);
      });
      item.addEventListener('focusin', () => syncHoveredTab(id));
      item.addEventListener('focusout', (event) => {
        if (!item.contains(event.relatedTarget)) syncHoveredTab(null);
      });
      item.addEventListener('click', (event) => {
        if (event.pointerType === 'mouse' || event.target.closest('a, button')) return;
        select(id, false);
      });
    });

    select(buttons[0]?.dataset.screenTarget, false);
  }

  // One-time subtle scroll entrances. Content remains visible by default without JS.
  const main = document.querySelector('.tool-case-main');
  if (!main || !window.IntersectionObserver || !Element.prototype.animate) return;
  const canMove = () => !reduced.matches && !document.documentElement.classList.contains('home-motion-off');
  const active = new Map();
  const revealTargets = [...main.querySelectorAll('.tool-status-card, .phone-stage-item, .decision-card, .tool-notes details')];

  const cancelAll = () => {
    active.forEach((animation) => animation.cancel());
    active.clear();
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (!canMove() || document.hidden || entry.target.contains(document.activeElement)) return;
      const siblings = revealTargets.filter((node) => node.parentElement === entry.target.parentElement);
      const delay = Math.min(Math.max(siblings.indexOf(entry.target), 0), 3) * 65;
      const animation = entry.target.animate([
        { opacity: 0.16, translate: '0 18px' },
        { opacity: 1, translate: '0 0' }
      ], { duration: 580, delay, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' });
      active.set(entry.target, animation);
      animation.onfinish = animation.oncancel = () => active.delete(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });

  revealTargets.forEach((target) => observer.observe(target));
  reduced.addEventListener('change', () => { if (reduced.matches) cancelAll(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAll(); });
  main.addEventListener('focusin', (event) => {
    active.forEach((animation, element) => {
      if (element.contains(event.target)) animation.cancel();
    });
  });
})();
