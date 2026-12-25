/* Local example orders. Data from browser storage is always rendered as text. */
const memberOrders = (() => {
    const byId = id => document.getElementById(id);
    const node = (tag, text = '', className = '') => {
        const element = document.createElement(tag); element.textContent = text; element.className = className; return element;
    };
    const button = (label, action, className = '') => {
        const element = node('button',label,className); element.type = 'button'; element.addEventListener('click',action); return element;
    };
    const image = className => {
        const container = node('div','',className), img = document.createElement('img');
        img.src = 'product-placeholder.svg'; img.alt = ''; container.append(img); return container;
    };
    const money = value => '¥' + value.toFixed(2);
    const canReceive = order => order.deliveryType === 'express' && ['pending','shipping'].includes(order.status);
    const canShowVoucher = order => order.deliveryType === 'pickup' && order.status === 'pending';
    const listFeedback = node('p','','member-order-feedback'); listFeedback.id = 'ordersFeedback'; listFeedback.setAttribute('role','status'); byId('ordersContent').before(listFeedback);
    const detail = byId('orderDetailPage');
    const oldBack = detail.querySelector('.header-back');
    const back = button('',()=>memberDialogs.close('orderDetailPage'),'header-back'); back.append(...oldBack.childNodes); back.setAttribute('aria-label','返回订单列表'); oldBack.replaceWith(back);
    const detailNote = node('p','本页展示本地样例，不代表实际交易、支付或物流。模拟收货只修改浏览器中的样例状态。','member-demo-note');
    detail.querySelector('.order-detail-header').after(detailNote);
    const detailFeedback = node('p','','member-order-feedback'); detailFeedback.id = 'orderDetailFeedback'; detailFeedback.setAttribute('role','status'); detailNote.after(detailFeedback);
    byId('detailStatus').tabIndex = -1;
    memberDialogs.register('orderDetailPage',{titleSelector:'.header-title',initialFocus:'.header-back'});
    let returnOrderId = null, receiptOrderId = null;
    const listDetailButton = id => [...byId('ordersContent').querySelectorAll('.order-card-new')].find(row=>row.dataset.orderId === id)?.querySelector('[data-order-action="detail"]');
    detail.addEventListener('member-dialog-close',()=>{
        currentOrderDetail = null;
        listDetailButton(returnOrderId)?.focus({preventScroll:true});
    });

    const receipt = node('div','','modal-overlay member-receipt-dialog'); receipt.id = 'memberReceiptModal';
    const receiptContent = node('div','','modal-content');
    const receiptHeader = node('div','','modal-header'); receiptHeader.append(node('h3','模拟确认收货','modal-title'));
    const receiptBody = node('div','','modal-body');
    const receiptSummary = node('p','','member-demo-note'); receiptSummary.id = 'receiptOrderSummary';
    receiptBody.append(receiptSummary,node('p','此操作仅将本地样例标记为“已完成”，不通知商家、不改变真实订单或物流。','member-demo-note'));
    const receiptFooter = node('div','','modal-footer');
    const cancel = button('取消',()=>memberDialogs.close(receipt.id),'btn-modal btn-secondary'); cancel.id = 'cancelDemoReceipt';
    const apply = button('确认模拟收货',applyReceipt,'btn-modal');
    receiptFooter.append(cancel,apply);receiptContent.append(receiptHeader,receiptBody,receiptFooter);receipt.append(receiptContent);document.body.append(receipt);
    memberDialogs.register(receipt.id,{initialFocus:'#cancelDemoReceipt'});
    receipt.addEventListener('member-dialog-close',()=>{receiptOrderId = null;});

    const voucher = byId('voucherQrModal');
    voucher.querySelector('.voucher-qr').replaceChildren(node('strong','演示占位'),node('span','非有效取货码'));
    const voucherSummary = node('p','','member-demo-note'); voucherSummary.id = 'voucherOrderSummary'; voucher.querySelector('.modal-body').prepend(voucherSummary);
    const voucherFooter = node('div','','modal-footer');voucherFooter.append(button('返回',()=>memberDialogs.close(voucher.id),'btn-modal'));voucher.querySelector('.voucher-modal-content').append(voucherFooter);
    memberDialogs.register(voucher.id);

    function status(order) {
        if(order.status === 'demo')return '演示记录';
        if(order.status === 'pending')return order.deliveryType === 'pickup' ? '待自提（样例）' : '待收货（样例）';
        return ({shipping:'配送中（样例）',completed:'已完成（样例）'})[order.status] || '状态未提供';
    }
    function render(message) {
        if(message !== undefined)listFeedback.textContent = message;
        const container = byId('ordersContent'); container.replaceChildren();
        if(!orders.length) {
            const empty = node('div','','cart-empty'); empty.append(node('p','暂无本地演示订单','cart-empty-text'),button('浏览样例商品',()=>switchPage('home'),'cart-empty-btn')); container.append(empty); return;
        }
        for(const order of orders) {
            const card = node('article','','order-card-new'); card.dataset.orderId = order.id; card.setAttribute('aria-label','订单：' + order.id);
            const header = node('div','','order-card-header'); header.append(node('span','订单号：' + order.id,'order-card-orderNo'),node('span',status(order),'order-card-status ' + order.status));
            const top = node('div','','order-card-top'), product = node('div','','order-card-product'), info = node('div','','order-card-info');
            const amount = node('div','','order-card-detail'); amount.append(node('span',money(order.product.price)),node('span','× ' + (order.quantity || 1),'order-card-qty'));
            info.append(node('h3',order.product.name,'order-card-name'),amount,node('p',(order.deliveryType === 'pickup' ? '门店自提' : '快递配送') + ' · ' + (order.purchaseMethod === 'code' ? '权益兑换' : '付费购买'),'member-order-method'));
            product.append(image('order-card-image'),info);top.append(product);
            const bottom = node('div','','order-card-bottom'), total = node('div','','order-card-total'), actions = node('div','','order-card-actions');
            total.append(node('span',order.status === 'demo' ? '参考商品金额' : '样例合计','order-card-total-label'),node('span',money(order.total),'order-card-total-price'));
            const open = button('查看详情',()=>openDetail(order.id),'order-card-btn secondary'); open.dataset.orderAction = 'detail'; actions.append(open);
            if(canReceive(order))actions.append(button('模拟收货',()=>confirm(order.id),'order-card-btn primary'));
            if(canShowVoucher(order))actions.append(button('查看样例凭证',()=>showVoucher(order.id),'order-card-btn primary'));
            bottom.append(total,actions);card.append(header,top,bottom);container.append(card);
        }
    }
    function paintDetail(order) {
        const set = (id,value) => {byId(id).textContent = value || '未提供';};
        set('detailStatus',status(order));set('detailStatusText',status(order));set('detailOrderId','订单号：' + order.id);set('detailOrderNo',order.id);set('detailTime',order.createTime);
        const product = byId('detailProduct'), info = node('div','','order-detail-product-info');
        info.append(node('h3',order.product.name,'order-detail-product-name'),node('p','数量：' + (order.quantity || 1),'order-detail-product-qty'),node('p',money(order.product.price),'order-detail-product-price'));
        product.replaceChildren(image('order-detail-product-image'),info);
        const pickup = order.deliveryType === 'pickup', code = order.purchaseMethod === 'code', demo = order.status === 'demo';
        set('detailDelivery',order.deliveryText || (pickup ? '门店自提（样例）' : '快递配送（样例）'));
        byId('expressInfo').style.display = pickup ? 'none' : 'block';byId('pickupInfo').style.display = pickup ? 'block' : 'none';
        set('detailPickupStore',order.pickupStore?.name);set('detailPickupAddress',order.pickupStore?.address);
        set('detailReceiver',order.address?.name);set('detailReceiverPhone',order.address?.phone);set('detailAddress',order.address ? (order.address.region || '') + ' ' + (order.address.detail || '') : '未提供');
        set('detailLogistics',order.logistics?.company);set('detailTrackingNo',order.logistics?.trackingNo);
        set('detailPurchase',order.purchaseText || (code ? '权益兑换（样例）' : '付费购买（样例）'));
        set('detailPaymentState',demo ? '本地演示，未支付' : '样例在线支付（非真实交易）');
        byId('detailAmount').previousElementSibling.textContent = demo ? '参考商品金额' : '样例支付金额';
        byId('detailCodeAmount').previousElementSibling.textContent = demo ? '参考商品金额' : '样例兑换金额';
        set('detailAmount',money(order.total));set('detailCodeAmount',money(order.total));set('detailVoucher',order.voucher || '样例未提供券信息');
        byId('payInfo').style.display = code ? 'none' : 'block';byId('codeInfo').style.display = code ? 'block' : 'none';
        const footer = byId('detailFooter');footer.replaceChildren(button('返回',()=>memberDialogs.close(detail.id),'btn-detail-secondary btn-detail-action'));
        if(canReceive(order))footer.append(button('模拟收货',()=>confirm(order.id),'btn-detail-primary btn-detail-action'));
        if(canShowVoucher(order))footer.append(button('查看样例凭证',()=>showVoucher(order.id),'btn-detail-primary btn-detail-action'));
    }
    function openDetail(id) {
        const order = orders.find(item=>item.id === id);if(!order)return;
        currentOrderDetail = order;returnOrderId = id;detailFeedback.textContent = '';paintDetail(order);
        detail.querySelector('.order-detail-page').scrollTop = 0;memberDialogs.open(detail.id);
    }
    function confirm(id) {
        const order = orders.find(item=>item.id === id);if(!order || !canReceive(order))return;
        receiptOrderId = id;receiptSummary.textContent = order.product.name + ' × ' + (order.quantity || 1) + '\n订单号：' + order.id;memberDialogs.open(receipt.id);
    }
    function applyReceipt() {
        const order = orders.find(item=>item.id === receiptOrderId);
        if(memberDialogs.top() !== receipt.id || !order || !canReceive(order))return;
        order.status = 'completed';const saved = demoStore.write('orders',JSON.stringify(orders));
        const message = saved ? '本地样例已标记为已完成；未变更真实订单。' : '本次演示已标记为已完成；缓存不可用，刷新后不保留。';
        memberDialogs.close(receipt.id);render(message);
        if(memberDialogs.top() === detail.id && currentOrderDetail?.id === order.id) {
            paintDetail(order);detailFeedback.textContent = message;byId('detailStatus').focus();
        } else listDetailButton(order.id)?.focus({preventScroll:true});
    }
    function showVoucher(id) {
        const order = orders.find(item=>item.id === id);if(!order || !canShowVoucher(order))return;
        byId('voucherCode').textContent = order.id;
        voucherSummary.textContent = order.product.name + ' × ' + (order.quantity || 1) + '\n样例自提门店：' + (order.pickupStore?.name || '未提供');
        memberDialogs.open(voucher.id);
    }
    return {render,openDetail,confirm,showVoucher,status};
})();
function renderOrders() { memberOrders.render(); }
function openOrderDetail(id) { memberOrders.openDetail(id); }
function closeOrderDetail() { memberDialogs.close('orderDetailPage'); }
function confirmReceipt(id) { memberOrders.confirm(id); }
function confirmReceiptFromDetail() { if(currentOrderDetail)memberOrders.confirm(currentOrderDetail.id); }
function showVoucherQr(id) { memberOrders.showVoucher(id); }
function showVoucherQrFromDetail() { if(currentOrderDetail)memberOrders.showVoucher(currentOrderDetail.id); }
function getStatusText(status,deliveryType = 'express') { return memberOrders.status({status,deliveryType}); }
