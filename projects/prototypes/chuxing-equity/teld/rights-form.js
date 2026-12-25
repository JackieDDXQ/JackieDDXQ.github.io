// Local demonstration checks only: no storage, submission or business API calls.
(() => {
  const root = document.querySelector('.form-container');
  if (!root) return;
  const status = document.getElementById('config-check-status');
  document.getElementById('check-config').hidden = false;
  let sequence = 0;
  function labelControls() {
    root.querySelectorAll('.form-group').forEach(group => {
      const label = group.querySelector('label:not(.switch)');
      const control = [...group.querySelectorAll('input, select, textarea, [contenteditable="true"]')]
        .find(input => input.closest('.form-group') === group);
      if (!label || !control) return;
      if (control.type === 'radio') {
        const radios = group.querySelector('.radio-group');
        radios?.setAttribute('role', 'radiogroup');
        radios?.setAttribute('aria-label', label.textContent.trim());
        return;
      }
      control.id ||= 'rights-field-' + (++sequence);
      if (control.isContentEditable) {
        control.setAttribute('role', 'textbox');
        control.setAttribute('aria-multiline', 'true');
        control.setAttribute('aria-label', label.textContent.trim());
      } else {
        label.htmlFor = control.id;
        if (label.classList.contains('required')) control.required = true;
      }
    });
  }
  labelControls();
  new MutationObserver(labelControls).observe(root, {childList: true, subtree: true});
  document.getElementById('check-config').addEventListener('click', () => {
    labelControls();
    root.querySelectorAll('[aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
    const invalid = [...root.querySelectorAll('input, select, textarea')]
      .find(input => input.getClientRects().length && !input.disabled && !input.checkValidity());
    if (invalid) {
      invalid.setAttribute('aria-invalid', 'true');
      const name = invalid.labels?.[0]?.textContent.trim() || invalid.placeholder || '当前字段';
      status.textContent = '请检查“' + name + '”：补全必填内容或输入允许范围内的数值。';
      invalid.focus();
      invalid.reportValidity();
    } else {
      status.textContent = '基础字段检查通过。仅检查必填和数值范围，未保存配置，也未验证后端业务规则。刷新页面会重置演示内容。';
    }
  });
  for (const type of ['input', 'change']) root.addEventListener(type, event => {
    event.target.removeAttribute('aria-invalid');
    status.textContent = '';
  });
})();
