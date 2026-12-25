(() => {
  const directory = document.querySelector('.prototype-context details');
  const links = [...directory.querySelectorAll('a')];
  function syncLocation() {
    const current = location.hash || '#/map-list';
    links.forEach(link => {
      if (link.hash === current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const selected = links.find(link => link.hash === current);
    if (selected) document.title = selected.textContent + ' · 和包出行原型';
  }
  directory.addEventListener('click', event => {
    if (!event.target.closest('a') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    directory.open = false;
    requestAnimationFrame(() => {
      const root = document.getElementById('root');
      root.focus({ preventScroll: true });
      root.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  });
  window.addEventListener('hashchange', syncLocation);
  syncLocation();
})();
