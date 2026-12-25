/* Local checkout demonstration: no payment, redemption or fulfillment service. */
const memberCheckout = (() => {
    const byId = id => document.getElementById(id);
    let pendingOrder = null, pendingStore = '';
    const node = (tag, text, className = '') => {
        const element = document.createElement(tag);
        element.textContent = text; element.className = className; return element;
    };
    const asButton = element => {
        const button = document.createElement('button'); button.type = 'button';
        for (const attr of element.attributes) button.setAttribute(attr.name, attr.value);
        button.replaceChildren(...element.childNodes); element.replaceWith(button); return button;
    };
    const controlIds = ['deliveryExpress', 'deliveryPickup', 'purchasePay', 'purchaseCode', 'pickupStoreLink'];
    controlIds.forEach(id => asButton(byId(id)));
    for (const [selector, label] of [['.delivery-options','配送方式'], ['.purchase-options','购买方式']]) {
        const group = document.querySelector(selector); group.setAttribute('role','group'); group.setAttribute('aria-label',label);
    }
    const quantityButtons = document.querySelectorAll('#productDetailPage .qty-btn');
    quantityButtons[0].setAttribute('aria-label','减少数量'); quantityButtons[1].setAttribute('aria-label','增加数量');
    byId('detailQty').setAttribute('aria-live','polite');
    document.querySelector('#productDetailPage .quantity-label').textContent = '数量（演示上限 99）';
    const info = document.querySelector('#productDetailPage .product-detail-info');
    info.prepend(node('p','本地体验：商品、价格和门店均为样例；不会支付、扣券、发货或备货。','member-demo-note'));
    const addressSummary = node('p','','member-demo-note'); addressSummary.id = 'checkoutAddressSummary';
    const addressButton = node('button','管理演示收货地址','member-checkout-link'); addressButton.type = 'button'; addressButton.addEventListener('click',showAddressModal);
    info.append(addressSummary,addressButton);
    const feedback = node('p','','member-checkout-feedback'); feedback.id = 'checkoutFeedback'; feedback.setAttribute('role','status'); info.append(feedback);
    const ordersNote = node('p','本页全部为样例或本地演示记录，不代表真实交易、付款或配送状态。','member-demo-note');
    byId('ordersPage').prepend(ordersNote);
    const confirm = byId('confirmOrderModal');
    confirm.querySelector('.modal-body').prepend(node('p','核对后只生成本地记录。金额为商品参考价，不是实际应付金额；付费与兑换选项均不进行真实交易。','member-demo-note'));
    confirm.querySelector('.confirm-total-label').textContent = '参考商品金额';
    const changeAddress = node('button','更改默认地址','member-checkout-link'); changeAddress.type = 'button'; changeAddress.addEventListener('click',showAddressModal);
    byId('confirmAddressSection').append(changeAddress);
    ['confirmOrderModal','successModal','pickupStoreModal'].forEach(id => memberDialogs.register(id, {initialFocus: id === 'pickupStoreModal' ? '#storeSearchInput' : null}));
    confirm.addEventListener('member-dialog-close',()=>{pendingOrder = null;});
    byId('addressModal').addEventListener('member-dialog-close',()=>{sync();if(memberDialogs.top() === 'confirmOrderModal') prepare();});
    for (const id of ['addAddressModal','editAddressModal']) byId(id).addEventListener('member-dialog-close',sync);

    byId('storeSearchInput').setAttribute('aria-label','搜索样例门店名称或地址');
    const storeBody = document.querySelector('#pickupStoreModal .store-modal-body');
    storeBody.prepend(node('p','以下为固定样例，不提供实时距离、营业或库存查询。选择后点击“使用此门店”确认。','member-demo-note'));
    const storeStatus = node('p','','member-checkout-feedback'); storeStatus.id = 'storeResultStatus'; storeStatus.setAttribute('role','status'); storeBody.insertBefore(storeStatus,byId('storeList'));
    document.querySelectorAll('.store-filter-tag').forEach(element=>{
        const city = element.getAttribute('onclick').match(/filterStores\('([^']+)'\)/)[1];
        const button = asButton(element); button.dataset.city = city;
    });
    const storeFooter = node('div','','modal-footer member-store-footer');
    const cancelStore = node('button','取消','btn-modal btn-secondary'); cancelStore.addEventListener('click',()=>memberDialogs.close('pickupStoreModal'));
    const useStore = node('button','使用此门店','btn-modal'); useStore.id = 'useDemoStore'; useStore.addEventListener('click',()=>{
        if(!storeList.some(store=>store.name === pendingStore))return;
        selectedStore = pendingStore; memberDialogs.close('pickupStoreModal'); sync(); feedback.textContent = '已选择样例门店：' + selectedStore;
    });
    storeFooter.append(cancelStore,useStore); document.querySelector('#pickupStoreModal .store-modal-content').append(storeFooter);

    function sync() {
        for (const [id, active] of [['deliveryExpress',deliveryType === 'express'], ['deliveryPickup',deliveryType === 'pickup'], ['purchasePay',purchaseMethod === 'pay'], ['purchaseCode',purchaseMethod === 'code']]) {
            byId(id).classList.toggle('active',active); byId(id).setAttribute('aria-pressed',String(active));
        }
        quantityButtons[0].disabled = detailQty <= 1; quantityButtons[1].disabled = detailQty >= 99;
        byId('detailQty').textContent = detailQty;
        const isExpress = deliveryType === 'express';
        byId('pickupStoreLink').style.display = isExpress ? 'none' : 'block';
        byId('pickupStoreLink').textContent = selectedStore ? '已选：' + selectedStore + ' · 更换门店' : '选择样例自提门店';
        addressSummary.hidden = addressButton.hidden = !isExpress;
        const address = userData.addresses.find(item=>item.isDefault) || userData.addresses[0];
        addressSummary.textContent = address ? '默认演示地址：' + address.name + ' · ' + address.region + ' ' + address.detail : '尚无演示地址，请添加一条虚构地址后继续。';
    }
    function reset() { pendingOrder = null; feedback.textContent = ''; sync(); }
    function stores() {
        const keyword = byId('storeSearchInput').value.trim().toLowerCase();
        const filtered = storeList.filter(store=>(currentStoreFilter === 'all' || store.city === currentStoreFilter) && (store.name + store.address).toLowerCase().includes(keyword));
        document.querySelectorAll('.store-filter-tag').forEach(button=>{
            const active = button.dataset.city === currentStoreFilter;
            button.classList.toggle('active',active); button.setAttribute('aria-pressed',String(active));
        });
        const container = byId('storeList'); container.replaceChildren();
        if (!filtered.length) container.append(node('p','没有匹配的样例门店，请修改搜索内容或切换城市。','member-demo-note'));
        for (const store of filtered) {
            const button = node('button','','pickup-store-item'); button.type = 'button';
            button.classList.toggle('selected',pendingStore === store.name); button.setAttribute('aria-pressed',String(pendingStore === store.name));
            button.setAttribute('aria-label','选择门店：' + store.name);
            button.append(node('span',store.name,'pickup-store-name'),node('span',store.address,'pickup-store-address'),node('span','样例营业时间：' + store.time,'pickup-store-time'));
            button.addEventListener('click',()=>{pendingStore = store.name;stores();[...container.querySelectorAll('button')].find(item=>item.getAttribute('aria-label') === '选择门店：' + store.name)?.focus();});
            container.append(button);
        }
        storeStatus.textContent = '显示 ' + filtered.length + ' / ' + storeList.length + ' 家样例门店。' + (pendingStore ? '待确认：' + pendingStore : '尚未选择门店。');
        useStore.disabled = !pendingStore;
    }
    function showStores() {
        currentStoreFilter = 'all'; byId('storeSearchInput').value = ''; pendingStore = selectedStore;
        stores(); memberDialogs.open('pickupStoreModal');
    }
    function prepare() {
        if (!currentProduct) return false;
        const address = userData.addresses.find(item=>item.isDefault) || userData.addresses[0];
        const store = storeList.find(item=>item.name === selectedStore);
        const valid = deliveryType === 'express' ? !!address : !!store;
        confirm.querySelector('[onclick="submitOrder()"]').disabled = !valid;
        byId('confirmProductName').textContent = currentProduct.name;
        byId('confirmProductPrice').textContent = '¥' + currentProduct.price.toFixed(2);
        byId('confirmQuantity').textContent = detailQty;
        byId('confirmDelivery').textContent = deliveryType === 'express' ? '快递配送（演示）' : '门店自提（演示）';
        byId('confirmPurchase').textContent = purchaseMethod === 'pay' ? '付费方式演示 · 不扣款' : '权益方式演示 · 不核验或扣券';
        byId('confirmTotal').textContent = '¥' + (currentProduct.price * detailQty).toFixed(2);
        byId('confirmStoreSection').style.display = deliveryType === 'pickup' ? 'flex' : 'none';
        byId('confirmAddressSection').style.display = deliveryType === 'express' ? 'flex' : 'none';
        byId('confirmStore').textContent = store ? store.name + '\n' + store.address : '请先选择样例门店';
        byId('confirmAddress').textContent = address ? address.name + ' ' + address.phone + '\n' + address.region + ' ' + address.detail : '暂无地址，请通过“更改默认地址”添加虚构地址。';
        pendingOrder = valid ? {
            product:{id:currentProduct.id,name:currentProduct.name,price:currentProduct.price},quantity:detailQty,
            total:Number((currentProduct.price * detailQty).toFixed(2)),status:'demo',deliveryType,
            deliveryText:byId('confirmDelivery').textContent,purchaseMethod,purchaseText:byId('confirmPurchase').textContent,
            ...(deliveryType === 'express' ? {address:{...address},logistics:{company:'本地演示，不实际发货',trackingNo:'无实际运单'}} : {pickupStore:{...store}}),
            ...(purchaseMethod === 'code' ? {voucher:'兑换方式演示，未核验或扣券'} : {})
        } : null;
        return valid;
    }
    function preview() {
        if (!currentProduct) return;
        if(deliveryType === 'pickup' && !selectedStore) {feedback.textContent = '请选择并确认样例自提门店，然后再次预览订单。';showStores();return;}
        if(deliveryType === 'express' && !userData.addresses.length) {feedback.textContent = '请添加虚构收货地址，关闭地址窗口后再次预览订单。';showAddressModal();return;}
        if(prepare())memberDialogs.open('confirmOrderModal');
    }
    function submit() {
        if(!pendingOrder || memberDialogs.top() !== 'confirmOrderModal')return;
        const order = {...pendingOrder,id:'DEMO-' + Date.now() + '-' + Math.random().toString(36).slice(2,7),createTime:new Date().toLocaleString()};
        pendingOrder = null; confirm.querySelector('[onclick="submitOrder()"]').disabled = true;
        orders.unshift(order); const saved = demoStore.write('orders',JSON.stringify(orders));
        memberDialogs.close('confirmOrderModal');
        byId('successModal').querySelector('.success-desc').textContent = (saved ? '记录已保存在此浏览器。' : '缓存不可用：记录只在本次页面内有效，刷新后不保留。') + '未支付、未扣券，不会配送或备货。';
        renderOrders(); memberDialogs.open('successModal');
    }
    return {reset,sync,stores,showStores,preview,submit};
})();
function selectDelivery(type) { if(!['express','pickup'].includes(type))return;deliveryType=type;memberCheckout.sync(); }
function selectPurchaseMethod(method) { if(!['pay','code'].includes(method))return;purchaseMethod=method;memberCheckout.sync(); }
function updateDetailQty(delta) { detailQty=Math.min(99,Math.max(1,detailQty+delta));memberCheckout.sync(); }
function showPickupStores() { memberCheckout.showStores(); }
function renderStoreList() { memberCheckout.stores(); }
function filterStores(city) { currentStoreFilter=city;memberCheckout.stores(); }
function buyNow() { memberCheckout.preview(); }
function submitOrder() { memberCheckout.submit(); }
