// Progressive screen selector for mini-tool case pages. All screens remain visible without JS.
(() => {
  const tabs = document.querySelector('[data-screen-tabs]');
  const items = [...document.querySelectorAll('[data-screen-id]')];
  if (!tabs || items.length === 0) return;

  tabs.hidden = false;
  const buttons = [...tabs.querySelectorAll('button[data-screen-target]')];

  function select(id, shouldScroll) {
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.screenTarget === id));
    });
    items.forEach((item) => {
      const match = item.dataset.screenId === id;
      item.classList.toggle('is-highlighted', match);
      if (match && shouldScroll) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        item.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest', inline: 'nearest' });
      }
    });
  }

  tabs.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-screen-target]');
    if (!button) return;
    select(button.dataset.screenTarget, true);
  });

  select(buttons[0]?.dataset.screenTarget, false);
})();
