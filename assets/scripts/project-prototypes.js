// Interactive Prototypes tab (#prototypes) & end-type filter.
// Without JavaScript, all prototype groups and cards remain visible as normal links.
(() => {
  const panel = document.getElementById('prototype-collections');
  if (!panel) return;

  const filterBar = panel.querySelector('.proto-filters');
  const filterBtns = filterBar ? [...filterBar.querySelectorAll('[data-proto-filter]')] : [];
  const statusEl = panel.querySelector('[data-proto-count]');
  const cards = [...panel.querySelectorAll('.proto-card')];
  const groups = [...panel.querySelectorAll('.proto-group')];
  const viewToggle = document.querySelector('[data-home-views]');
  const protoViewBtn = viewToggle?.querySelector('[data-home-view="prototypes"]');

  if (filterBar && filterBtns.length) {
    filterBar.hidden = false;
    const applyFilter = (type) => {
      let visibleCount = 0;
      filterBtns.forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.protoFilter === type));
      });
      cards.forEach(card => {
        const types = (card.dataset.protoType || '').split(/\s+/).filter(Boolean);
        const match = type === 'all' || types.includes(type);
        card.hidden = !match;
        if (match) visibleCount += 1;
      });
      groups.forEach(group => {
        const hasVisible = [...group.querySelectorAll('.proto-card')].some(c => !c.hidden);
        group.hidden = !hasVisible;
      });
      if (statusEl) {
        const labelMap = {
          all: '全部端型',
          mobile: '移动端 H5',
          admin: 'Web 后台',
          dashboard: '数据看板'
        };
        statusEl.textContent = `当前显示 ${visibleCount} 项入口（${labelMap[type] || '全部'}）`;
      }
    };

    filterBar.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-proto-filter]');
      if (!btn) return;
      applyFilter(btn.dataset.protoFilter);
    });
    applyFilter('all');
  }

  const restoreFromHash = () => {
    if (!protoViewBtn) return;
    const hash = location.hash;
    if (hash === '#prototypes' || hash === '#prototype-collections') {
      protoViewBtn.click();
      const target = document.getElementById('collections') || panel;
      if (target) {
        const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        requestAnimationFrame(() => target.scrollIntoView({ behavior, block: 'start' }));
      }
    }
  };

  restoreFromHash();
  window.addEventListener('hashchange', restoreFromHash);
})();
