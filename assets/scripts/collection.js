// Navigation is visible without JavaScript. Enhancement only collapses the mobile menu.
(() => {
  const header = document.querySelector('.collection-header');
  const toggle = header?.querySelector('.menu-button');
  const nav = header?.querySelector('.collection-nav');
  if (toggle && nav) {
    header.classList.add('has-menu');
    const setMenu = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '关闭 ×' : '菜单 ＋';
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    header.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false); toggle.focus();
      }
    });
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    const mobile = matchMedia('(max-width: 700px)');
    let lastFocus = document.activeElement;
    document.addEventListener('focusin', () => { lastFocus = document.activeElement; });
    mobile.addEventListener('change', () => {
      const focus = document.activeElement === document.body ? lastFocus : document.activeElement;
      const focusWasInNav = nav.contains(focus);
      setMenu(false);
      if (mobile.matches && focusWasInNav) toggle.focus();
      else if (!mobile.matches && focus === toggle) nav.querySelector('a')?.focus();
    });
  }
  // Shared entrances for pages without their own scene choreography.
  const targets = [...document.querySelectorAll('.contact-content > *, .lab-page .intro > *, .lab-page .folder')];
  if (targets.length && 'IntersectionObserver' in window && Element.prototype.animate) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const active = new Map();
    const cancel = () => { active.forEach(animation => animation.cancel()); active.clear(); };
    const observer = new IntersectionObserver(entries => {
      let order = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (reduced.matches || document.hidden || entry.target.contains(document.activeElement)) continue;
        const animation = entry.target.animate([{opacity:.35,translate:'0 14px'},{opacity:1,translate:'0 0'}],
          {duration:480,delay:Math.min(order++,3)*55,easing:'cubic-bezier(.22,1,.36,1)'});
        active.set(entry.target, animation);
        animation.onfinish = animation.oncancel = () => active.delete(entry.target);
      }
    }, {threshold:.06});
    targets.forEach(target => observer.observe(target));
    reduced.addEventListener('change', () => { if (reduced.matches) cancel(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
    document.addEventListener('focusin', event => {
      active.forEach((animation, element) => { if (element.contains(event.target)) animation.cancel(); });
    });
    window.addEventListener('pagehide', cancel);
  }
  const views = document.querySelector('[data-home-views]');
  if (!views) return;
  views.hidden = false;
  const buttons = [...views.querySelectorAll('[data-home-view]')];
  function select(view) {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.homeView === view)));
    document.querySelectorAll('[data-home-panel]').forEach(panel => { panel.hidden = panel.dataset.homePanel !== view; });
  }
  views.addEventListener('click', event => {
    const button = event.target.closest('[data-home-view]');
    if (button) select(button.dataset.homeView);
  });
  select('projects');
})();
