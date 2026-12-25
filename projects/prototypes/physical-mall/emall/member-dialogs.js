/* Shared modal stack for member address and checkout transactions. */
const memberDialogs = (() => {
    const stack = [], settings = new Map();
    let background = [], previousOverflow = '';
    const focusables = panel => [...panel.querySelectorAll('button, input:not([type="hidden"]), select, textarea, a[href], summary, [tabindex="0"]')].filter(el => !el.disabled && !el.closest('[inert]') && el.getClientRects().length);
    const syncInert = () => {
        const top = stack.at(-1)?.panel;
        background.forEach(([element, inert]) => { element.inert = top ? element !== top : inert; });
    };
    const open = id => {
        const panel = document.getElementById(id);
        if (stack.some(item => item.panel === panel)) return;
        if (!stack.length) {
            background = [...document.body.children].map(element => [element, element.inert]);
            previousOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
        }
        stack.push({panel, source: document.activeElement, zIndex: panel.style.zIndex});
        panel.style.zIndex = String(200 + stack.length * 10);
        panel.classList.add('show'); syncInert();
        const selector = settings.get(id)?.initialFocus;
        (selector && panel.querySelector(selector) || focusables(panel)[0] || panel).focus({preventScroll:true});
    };
    const close = id => {
        const entry = stack.at(-1);
        if (!entry || entry.panel.id !== id) return;
        stack.pop(); entry.panel.classList.remove('show'); entry.panel.style.zIndex = entry.zIndex; syncInert();
        if (!stack.length) document.body.style.overflow = previousOverflow;
        if (entry.source.isConnected && !entry.source.closest('[inert]') && entry.source.getClientRects().length) entry.source.focus({preventScroll:true});
        else (stack.at(-1)?.panel.querySelector('button') || document.getElementById('headerTitle')).focus({preventScroll:true});
        entry.panel.dispatchEvent(new CustomEvent('member-dialog-close'));
    };
    const register = (id, options = {}) => {
        const panel = document.getElementById(id);
        if (settings.has(id)) return;
        settings.set(id, options);
        const title = panel.querySelector(options.titleSelector || 'h3');
        title.id = id + 'Title'; panel.tabIndex = -1;
        panel.classList.add('member-managed-dialog');
        panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', title.id);
        panel.querySelector('.modal-close, .store-modal-close')?.setAttribute('aria-label', '关闭' + title.textContent);
        panel.addEventListener('click', event => { if (event.target === panel) close(id); });
        panel.addEventListener('keydown', event => {
            if (stack.at(-1)?.panel !== panel) return;
            if (event.key === 'Escape') { event.preventDefault(); close(id); }
            if (event.key === 'Tab') {
                const items = focusables(panel), first = items[0], last = items.at(-1);
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
            }
        });
    };
    const oldClose = window.closeModal;
    window.closeModal = id => stack.at(-1)?.panel.id === id ? close(id) : oldClose(id);
    return {open, close, register, top: () => stack.at(-1)?.panel.id};
})();
