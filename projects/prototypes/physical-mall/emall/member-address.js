/* Address examples stay local. User text is rendered as text, never HTML. */
const memberAddress = (() => {
    const byId = id => document.getElementById(id);
    const node = (tag, text, className) => {
        const element = document.createElement(tag);
        if (text) element.textContent = text;
        if (className) element.className = className;
        return element;
    };
    const open = memberDialogs.open, close = memberDialogs.close;
    ['addressModal', 'addAddressModal', 'editAddressModal'].forEach(id => {
        const panel = byId(id);
        panel.classList.add('member-address-dialog');
        memberDialogs.register(id, {initialFocus: 'input:not([type="hidden"])'});
        if (id !== 'addressModal') panel.addEventListener('keydown', event => {
            if (event.key === 'Enter' && event.target.matches('input:not([type="checkbox"])')) {
                event.preventDefault(); save(id === 'addAddressModal' ? 'add' : 'edit');
            }
        });
    });
    for (const prefix of ['add', 'edit']) {
        const panel = byId(prefix + 'AddressModal');
        panel.querySelector('.modal-body').prepend(node('p', '仅保存在此浏览器的演示数据，请使用虚构姓名和地址。地区选项为有限样例，并非实时行政区划。', 'member-demo-note'));
        const feedback = node('p', '', 'member-address-feedback');
        feedback.id = prefix + 'AddressFeedback'; feedback.setAttribute('role', 'status');
        panel.querySelector('.modal-footer').prepend(feedback);
        panel.querySelector('.btn-modal').textContent = '保存到本地演示';
        for (const suffix of ['Name', 'Phone', 'Detail']) {
            const input = byId(prefix + suffix);
            input.previousElementSibling.htmlFor = input.id;
            input.required = true; input.autocomplete = 'off';
            input.maxLength = suffix === 'Name' ? 40 : suffix === 'Phone' ? 11 : 200;
        }
        byId(prefix + 'Phone').inputMode = 'numeric';
        for (const [suffix, label] of [['Province','省／直辖市'], ['City','城市'], ['District','区县']]) {
            byId(prefix + suffix).setAttribute('aria-label', label);
            byId(prefix + suffix).required = true;
        }
        panel.addEventListener('input', () => {
            feedback.textContent = '';
            panel.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
        });
    }
    const normalizeDefault = () => {
        const first = userData.addresses.find(address => address.isDefault) || userData.addresses[0];
        userData.addresses.forEach(address => { address.isDefault = address === first; });
    };
    const persist = () => {
        normalizeDefault();
        return demoStore.write('userData', JSON.stringify(userData));
    };
    const button = (label, action, className = '') => {
        const element = node('button', label, 'address-btn ' + className);
        element.type = 'button'; element.addEventListener('click', action);
        return element;
    };
    const render = (message = '') => {
        for (const id of ['addressList', 'addressModalList']) {
            const container = byId(id); container.replaceChildren(); container.tabIndex = -1;
            container.append(node('p', '本地演示地址 · 默认地址用于快递订单。不会提交给商家，请勿填写真实个人信息。', 'member-demo-note'));
            const status = node('p', message, 'member-address-feedback'); status.setAttribute('role', 'status'); container.append(status);
            if (!userData.addresses.length) container.append(node('p', '暂无收货地址，可添加一条虚构地址继续体验。', 'member-demo-note'));
            for (const address of userData.addresses) {
                const card = node('article', '', 'address-item');
                const title = node('h3', address.name + ' · ' + address.phone, 'address-name');
                card.append(title);
                if (address.isDefault) card.append(node('span', '默认', 'address-tag'));
                card.append(node('p', address.region + ' ' + address.detail, 'address-detail'));
                const actions = node('div', '', 'address-actions');
                const edit = button('编辑', () => editAddress(address.id), 'edit');
                edit.setAttribute('aria-label', '编辑地址：' + address.name);
                actions.append(edit);
                if (!address.isDefault) actions.append(button('设为默认', () => {
                    userData.addresses.forEach(item => { item.isDefault = item === address; });
                    const saved = persist(); render(saved ? '已更新本地默认地址。' : '已更新本次演示；缓存不可用，刷新后不保留。');
                    container.querySelectorAll('.address-item')[userData.addresses.indexOf(address)].querySelector('button').focus();
                }));
                actions.append(button('删除', () => {
                    actions.replaceChildren(node('span', '删除这条本地地址？'));
                    actions.append(button('取消', () => { render(); container.querySelectorAll('.address-item')[userData.addresses.indexOf(address)].querySelector('button').focus(); }));
                    const confirm = button('确认删除', () => {
                        userData.addresses = userData.addresses.filter(item => item !== address);
                        const saved = persist(); render(saved ? '本地地址已删除。' : '已从本次演示移除；缓存不可用，刷新后不保留。');
                        (container.querySelector('.address-item button') || (id === 'addressList' ? byId('addressPage') : byId('addressModal')).querySelector('.btn-add-address')).focus();
                    }, 'delete'); actions.append(confirm); actions.querySelector('button').focus();
                }, 'delete'));
                card.append(actions); container.append(card);
            }
        }
    };
    const resetFeedback = prefix => {
        byId(prefix + 'AddressFeedback').textContent = '';
        byId(prefix + 'AddressModal').querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    };
    const save = prefix => {
        const value = suffix => byId(prefix + suffix).value.trim();
        const checks = [['Name', !!value('Name'), '请填写虚构收货人姓名。'], ['Phone', /^1\d{10}$/.test(value('Phone')), '请填写 11 位演示手机号。'], ['Province', !!value('Province'), '请选择省／直辖市。'], ['City', !!value('City'), '请选择城市。'], ['District', !!value('District'), '请选择区县。'], ['Detail', !!value('Detail'), '请填写虚构详细地址。']];
        resetFeedback(prefix);
        for (const [suffix, valid, message] of checks) if (!valid) {
            byId(prefix + 'AddressFeedback').textContent = message;
            const field = byId(prefix + suffix); field.setAttribute('aria-invalid', 'true'); field.focus(); return;
        }
        const current = prefix === 'edit' ? userData.addresses.find(item => item.id === byId('editAddressId').value) : null;
        if (prefix === 'edit' && !current) return;
        const isDefault = byId(prefix + 'IsDefault').checked;
        if (isDefault) userData.addresses.forEach(item => { item.isDefault = false; });
        const province = value('Province'), city = value('City'), district = value('District');
        const address = {...current, id: current?.id || 'addr-' + Date.now() + '-' + Math.random().toString(36).slice(2,8), name: value('Name'), phone: value('Phone'), province, city, district, region: (city.startsWith(province) ? city : province + city) + district, detail: value('Detail'), isDefault};
        if (current) userData.addresses[userData.addresses.indexOf(current)] = address;
        else userData.addresses.push(address);
        const saved = persist(); render(saved ? '地址已保存到本地演示。' : '地址仅用于本次演示；缓存不可用，刷新后不保留。');
        close(prefix + 'AddressModal');
        const container = memberDialogs.top() === 'addressModal' ? byId('addressModalList') : byId('addressList');
        container.querySelectorAll('.address-item')[userData.addresses.indexOf(address)]?.querySelector('button').focus();
    };
    normalizeDefault();
    return {open, render, save, resetFeedback};
})();

function renderAddressList() { memberAddress.render(); }
function renderAddresses() { memberAddress.render(); }
function showAddressModal() { memberAddress.render(); memberAddress.open('addressModal'); }
function showAddAddress() {
    clearAddressForm(); initProvinceSelect();
    document.getElementById('addIsDefault').checked = userData.addresses.length === 0;
    memberAddress.resetFeedback('add'); memberAddress.open('addAddressModal');
}
function editAddress(id) {
    const address = userData.addresses.find(item => item.id === id);
    if (!address) return;
    const set = (suffix, value) => { document.getElementById('edit' + suffix).value = value; };
    set('AddressId', id); set('Name', address.name); set('Phone', address.phone); set('Detail', address.detail);
    document.getElementById('editIsDefault').checked = address.isDefault;
    initEditProvinceSelect();
    // Support old examples that omitted the province prefix for municipalities.
    for (const [province, cities] of Object.entries(regionData)) {
        for (const [city, districts] of Object.entries(cities)) {
            if ((address.province === province && address.city === city) || (address.region.startsWith(province) && address.region.includes(city))) {
                set('Province', province); onEditProvinceChange(); set('City', city); onEditCityChange();
                set('District', address.district || districts.find(district => address.region.endsWith(district)) || '');
            }
        }
    }
    memberAddress.resetFeedback('edit'); memberAddress.open('editAddressModal');
}
function confirmAddAddress() { memberAddress.save('add'); }
function confirmEditAddress() { memberAddress.save('edit'); }
