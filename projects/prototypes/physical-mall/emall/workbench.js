/* Enhance existing demo open/close functions without changing their business logic. */
(() => {
  const overlays = [...document.querySelectorAll('.modal-overlay')];
  const background = document.querySelector('.container');
  const focusable = panel => [...panel.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')]
    .filter(node => !node.disabled && node.tabIndex >= 0 && node.getClientRects().length);
  let active = null, returnFocus = null, originalInert = false;
  overlays.forEach((overlay, index) => {
    const panel = overlay.querySelector('.modal');
    if (!panel) return;
    const title = panel.querySelector('.modal-header h2, .modal-header > span');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.tabIndex = -1;
    if (title) {
      title.id ||= 'emall-dialog-title-' + index;
      panel.setAttribute('aria-labelledby', title.id);
    }
    panel.querySelector('.modal-close')?.setAttribute('aria-label', '关闭弹窗');
    panel.querySelectorAll('#logoPreview, #uploadArea, #upload-area').forEach(trigger => {
      trigger.tabIndex = 0;
      trigger.setAttribute('role', 'button');
      trigger.setAttribute('aria-label', trigger.id === 'logoPreview' ? '选择品牌 Logo 图片' : '选择导入文件');
      trigger.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          trigger.click();
        }
      });
    });
    panel.querySelectorAll('.form-group').forEach(group => {
      const label = group.querySelector('label');
      const input = group.querySelector('input:not([type="hidden"]), select, textarea');
      if (label && input?.id && !label.htmlFor) label.htmlFor = input.id;
    });
  });
  const sync = () => {
    const opened = overlays.find(overlay => overlay.getClientRects().length);
    if (opened === active) return;
    if (active) delete active.dataset.dialogOpen;
    if (opened) {
      if (!active) {
        returnFocus = document.activeElement;
        originalInert = background?.inert || false;
      }
      active = opened;
      if (background) background.inert = true;
      opened.dataset.dialogOpen = '';
      const panel = opened.querySelector('.modal');
      (focusable(panel)[0] || panel).focus({ preventScroll: true });
    } else {
      active = null;
      if (background) background.inert = originalInert;
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
      returnFocus = null;
    }
  };
  const observer = new MutationObserver(sync);
  overlays.forEach(overlay => observer.observe(overlay, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] }));
  document.addEventListener('keydown', event => {
    if (!active) return;
    const panel = active.querySelector('.modal');
    if (event.key === 'Escape') {
      event.preventDefault();
      panel.querySelector('.modal-close')?.click();
    } else if (event.key === 'Tab') {
      const items = focusable(panel), first = items[0], last = items.at(-1);
      if (!items.length) { event.preventDefault(); panel.focus(); }
      else if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  });
  sync();
})();
