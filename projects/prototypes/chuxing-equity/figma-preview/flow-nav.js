/* Shared origin-aware navigation helper for Figma prototype pages.
 * - Prevents index.html workbench from ever being loaded inside a phone iframe.
 * - Syncs route & navigation stack with parent workbench via postMessage (works on http:// AND file://).
 * - Falls back cleanly to sessionStorage / native hrefs when opened standalone or without JS.
 */
(function () {
  const STACK_KEY = 'chuxing_proto_stack_v1';
  const params = new URLSearchParams(location.search);
  const isEmbed = params.get('embed') === '1';
  const inIframe = window.self !== window.top;

  if (isEmbed) {
    document.documentElement.classList.add('is-embed');
    document.body.classList.add('is-embed');
  }

  function currentFile() {
    return location.pathname.split('/').pop() || 'index.html';
  }

  function cleanQuery() {
    const p = new URLSearchParams(location.search);
    p.delete('embed');
    return p.toString();
  }

  function currentRelUrl() {
    const file = currentFile();
    const qs = cleanQuery();
    return file + (qs ? '?' + qs : '');
  }

  function readStack() {
    try {
      const raw = sessionStorage.getItem(STACK_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeStack(stack) {
    try {
      sessionStorage.setItem(STACK_KEY, JSON.stringify(stack.slice(-16)));
    } catch (e) {}
  }

  function showLocalToast(msg) {
    const toast = document.getElementById('app-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toast._flowTimer);
    toast._flowTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  const file = currentFile();
  const qs = cleanQuery();
  const cur = currentRelUrl();

  // Standalone stack tracking
  if (!inIframe) {
    const stack = readStack();
    if (stack[stack.length - 1] !== cur) {
      const existingIdx = stack.lastIndexOf(cur);
      if (existingIdx >= 0) stack.length = existingIdx + 1;
      else stack.push(cur);
      writeStack(stack);
    }
  }

  // Notify parent workbench (works across both http:// and file:// opaque origins)
  if (inIframe) {
    try {
      window.parent.postMessage({
        type: 'chuxing-proto-nav',
        file: file,
        query: qs,
        isEmbed: isEmbed
      }, '*');
    } catch (e) {}
  }

  function resolveTarget(href) {
    if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:') || /^https?:/.test(href)) {
      return href;
    }
    if (!isEmbed || href.includes('embed=1')) return href;
    const [base, hash] = href.split('#');
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}embed=1${hash ? '#' + hash : ''}`;
  }

  // Rewrite internal links safely: never nest index.html inside an iframe!
  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href) return;
    if (/^\.\/index\.html(\b|#|\?)/.test(href)) {
      if (inIframe) {
        a.setAttribute('target', '_top');
      }
      return;
    }
    if (isEmbed && /^\.\/[^#]+\.html/.test(href)) {
      a.setAttribute('href', resolveTarget(href));
    }
  });

  // Home screen back arrow inside embedded phone should never load index.html inside the iframe
  document.querySelectorAll('[data-home-back]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (isEmbed || inIframe) {
        e.preventDefault();
        showLocalToast('已是「充电」流程首页，可点击左侧目录切换其他页面');
      }
    });
  });

  // Origin-aware back/close buttons
  document.querySelectorAll('[data-flow-back]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (inIframe) {
        e.preventDefault();
        try {
          window.parent.postMessage({
            type: 'chuxing-proto-back',
            fallback: btn.getAttribute('href') || ''
          }, '*');
        } catch (err) {
          location.href = resolveTarget(btn.getAttribute('href') || './station-list.html');
        }
        return;
      }
      const s = readStack();
      if (s.length > 1) {
        e.preventDefault();
        s.pop();
        const prev = s[s.length - 1];
        writeStack(s);
        location.href = resolveTarget('./' + prev);
      }
    });
  });

  window.ChuxingFlowNav = {
    resetTo(pageFile) {
      writeStack([pageFile]);
    },
    getStack: readStack,
    go(href) {
      location.href = resolveTarget(href);
    }
  };
})();
