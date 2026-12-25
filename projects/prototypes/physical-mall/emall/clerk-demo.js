/* A fixed-store local workflow demonstration, not store authorization or redemption. */
const clerkDemo = (() => {
    const storeName = '北京中关村店', byId = id => document.getElementById(id);
    let activePage = 'home', filter = 'all', pendingId = null;
    const node = (tag,text = '',className = '') => {const element = document.createElement(tag);element.textContent = text;element.className = className;return element;};
    const button = (text,action,className = '') => {const element = node('button',text,className);element.type = 'button';element.addEventListener('click',action);return element;};
    const app = byId('clerkApp'), home = byId('clerkHomePage'), input = byId('verifyOrderId');
    const feedback = node('p','','clerk-demo-feedback');feedback.id = 'clerkVerifyFeedback';feedback.setAttribute('role','status');
    const note = node('p','固定门店样例：仅核对北京中关村店的自提订单。不会调用摄像头、真实核销或通知商家；修改只保留在当前浏览器。','member-demo-note');note.id = 'clerkDemoNote';
    home.prepend(node('h1','门店核销演示','clerk-page-title'),note);
    byId('clerkOrdersPage').prepend(node('h1','本店样例订单','clerk-page-title'));
    byId('clerkProfilePage').prepend(node('h1','演示账号','clerk-page-title'));
    byId('clerkProfilePage').querySelector('.profile-page').prepend(node('p','账号只是本地演示身份，不代表真实门店权限。退出不会删除样例记录。','member-demo-note'));
    app.querySelector('.clerk-store').textContent = storeName + ' · 样例';
    const oldScan = app.querySelector('.scan-area');
    const scan = button('填入样例订单号',fillSample,'scan-area');oldScan.replaceWith(scan);
    const oldForm = app.querySelector('.verify-section'), form = node('form','','verify-section');form.append(...oldForm.childNodes);oldForm.replaceWith(form);
    const label = node('label','样例订单号','form-label');label.htmlFor = input.id;form.prepend(label);
    input.placeholder = '输入样例订单号';input.maxLength = 100;input.autocomplete = 'off';input.setAttribute('aria-describedby',note.id + ' ' + feedback.id);
    const lookupButton = form.querySelector('.btn-verify');lookupButton.removeAttribute('onclick');lookupButton.type = 'submit';lookupButton.textContent = '核对样例订单';form.append(feedback);
    form.addEventListener('submit',event=>{event.preventDefault();lookup(input.value.trim());});
    input.addEventListener('input',()=>{feedback.textContent = '';input.removeAttribute('aria-invalid');});
    const tabs = app.querySelector('.clerk-tab-bar');tabs.replaceChildren();tabs.setAttribute('aria-label','店员演示导航');
    for(const [page,label] of [['home','核销'],['orders','订单'],['profile','我的']]){
        const tab = button(label,()=>navigate(page),'clerk-tab');tab.dataset.page = page;tabs.append(tab);
    }
    const filters = app.querySelector('#clerkOrdersPage .filter-tags');filters.replaceChildren();filters.setAttribute('role','group');filters.setAttribute('aria-label','本店订单状态筛选');
    for(const [value,label] of [['all','全部'],['pending','待模拟核销'],['completed','已完成'],['demo','演示记录']]){
        const choice = button(label,()=>{filter = value;render();},'filter-tag');choice.dataset.filter = value;filters.append(choice);
    }
    const results = node('p','','clerk-demo-feedback');results.id = 'clerkResults';results.setAttribute('role','status');byId('clerkOrdersContent').before(results);
    const logFeedback = node('p','','clerk-demo-feedback');logFeedback.id = 'clerkLogFeedback';logFeedback.setAttribute('role','status');filters.before(logFeedback);
    const modal = node('div','','modal-overlay member-receipt-dialog');modal.id = 'clerkVerifyModal';
    const content = node('div','','modal-content'),header = node('div','','modal-header'),body = node('div','','modal-body'),footer = node('div','','modal-footer');
    header.append(node('h3','模拟门店核销','modal-title'));
    const summary = node('p','','member-demo-note');summary.id = 'clerkVerifySummary';
    body.append(summary,node('p','确认后仅把这条本地自提样例标记为已完成，并记录演示操作账号；不会生成有效取货凭证或执行真实核销。','member-demo-note'));
    const cancel = button('取消',()=>memberDialogs.close(modal.id),'btn-modal btn-secondary');cancel.id = 'cancelClerkVerify';
    const apply = button('确认模拟核销',commit,'btn-modal');footer.append(cancel,apply);content.append(header,body,footer);modal.append(content);document.body.append(modal);
    memberDialogs.register(modal.id,{initialFocus:'#cancelClerkVerify'});modal.addEventListener('member-dialog-close',()=>{pendingId = null;});
    const belongs = order => order.deliveryType === 'pickup' && order.pickupStore?.name === storeName;
    const eligible = order => belongs(order) && order.status === 'pending';
    function reason(order) {
        if(!clerkData.isLoggedIn)return '请先进入店员演示。';
        if(!order)return '没有找到该样例订单，请检查订单号。';
        if(order.deliveryType !== 'pickup')return '该订单是快递配送样例，不能进行门店核销。';
        if(!belongs(order))return '该样例不属于北京中关村店，不能在本店演示中核销。';
        if(order.status === 'completed')return '该样例已完成，不能重复模拟核销。';
        if(order.status === 'demo')return '这是用户端生成的演示记录，不是待核销样例。';
        if(order.status !== 'pending')return '该样例当前状态不支持模拟核销。';
        return '';
    }
    function lookup(id) {
        const order = orders.find(item=>item.id === id),error = id ? reason(order) : '请填写样例订单号，或点击“填入样例订单号”。';
        if(error){feedback.textContent = error;input.setAttribute('aria-invalid','true');input.focus();return;}
        input.removeAttribute('aria-invalid');feedback.textContent = '';pendingId = id;
        summary.textContent = order.product.name + ' × ' + (order.quantity || 1) + '\n订单号：' + order.id + '\n样例门店：' + storeName + '\n演示操作账号：' + clerkData.username;
        memberDialogs.open(modal.id);
    }
    function fillSample() {
        const order = orders.find(eligible);
        if(order){input.value = order.id;input.removeAttribute('aria-invalid');feedback.textContent = '已填入本店待核销样例，请核对；未调用摄像头。';}
        else {input.value = '';feedback.textContent = '本店暂无待模拟核销的样例。可到“订单”查看当前记录。';}
        input.focus();
    }
    function render() {
        const local = orders.filter(belongs),visible = local.filter(order=>filter === 'all' || order.status === filter);
        for(const choice of filters.querySelectorAll('button')){const selected = choice.dataset.filter === filter;choice.classList.toggle('active',selected);choice.setAttribute('aria-pressed',String(selected));}
        results.textContent = '当前显示 ' + visible.length + ' / ' + local.length + ' 条本店自提样例；不含其他门店与快递订单。';
        const container = byId('clerkOrdersContent');container.replaceChildren();
        if(!visible.length){container.append(node('p','暂无符合此筛选条件的本店样例。','member-demo-note'));return;}
        for(const order of visible){
            const card = node('article','','clerk-order-card');card.dataset.orderId = order.id;card.setAttribute('aria-label','本店订单：' + order.id);
            const header = node('div','','clerk-order-header');header.append(node('span',order.id,'clerk-order-id'),node('span','样例金额 ¥' + order.total.toFixed(2),'clerk-order-price'));
            card.append(header,node('p',order.createTime,'clerk-order-time'),node('h2',order.product.name + ' × ' + (order.quantity || 1),'clerk-order-product'));
            const status = order.status === 'pending' ? '待模拟核销' : order.status === 'completed' ? '已完成（样例）' : order.status === 'demo' ? '演示记录 · 不核销' : '其他样例状态';
            card.append(node('p',status,'clerk-order-status'));
            if(order.clerkReceipt){card.append(node('p','演示操作账号：' + order.clerkReceipt.operator,'clerk-demo-metadata'),node('p','本地模拟时间：' + order.clerkReceipt.at,'clerk-demo-metadata'));}
            else card.append(node('p',order.status === 'completed' ? '核销操作信息：原始样例未提供' : '尚无本地模拟核销记录','clerk-demo-metadata'));
            if(eligible(order))card.append(button('核对并模拟',()=>lookup(order.id),'btn-verify'));
            container.append(card);
        }
    }
    function navigate(page) {
        if(!['home','orders','profile'].includes(page))return;
        activePage = page;
        for(const item of app.querySelectorAll('.page'))item.classList.toggle('active',item.id === 'clerk' + page[0].toUpperCase() + page.slice(1) + 'Page');
        for(const tab of tabs.querySelectorAll('button')){const active = tab.dataset.page === page;tab.classList.toggle('active',active);if(active)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');}
        if(page === 'orders')render();
        updateUserInfo();window.scrollTo(0,0);
        const title = app.querySelector('.page.active h1');title.tabIndex = -1;title.focus({preventScroll:true});
    }
    function commit() {
        const order = orders.find(item=>item.id === pendingId);
        if(memberDialogs.top() !== modal.id || reason(order))return;
        order.status = 'completed';order.clerkReceipt = {operator:clerkData.username,at:new Date().toLocaleString()};
        const saved = demoStore.write('orders',JSON.stringify(orders));memberDialogs.close(modal.id);
        const message = saved ? '本地样例已模拟核销；未执行真实核销。' : '本次演示已完成；缓存不可用，刷新后不保留。';
        feedback.textContent = logFeedback.textContent = message;render();renderOrders();
        if(activePage === 'home')input.focus();else filters.querySelector('[aria-pressed="true"]').focus();
    }
    function enter() {filter = 'all';pendingId = null;input.value = '';input.removeAttribute('aria-invalid');feedback.textContent = logFeedback.textContent = '';navigate('home');}
    function logout() {
        clerkData.isLoggedIn = false;clerkData.username = '';demoStore.write('clerkData',JSON.stringify(clerkData));
        app.classList.remove('active');byId('clerkLoginPage').style.display = 'none';byId('loginPage').style.display = 'flex';
        byId('userEntryFeedback').textContent = '已退出本地店员演示，样例记录仍保留。';byId('loginPage').querySelector('.identity-switch').focus();
    }
    return {enter,logout,navigate,render,lookup,fillSample};
})();
function clerkSwitchPage(page) { clerkDemo.navigate(page); }
function renderClerkOrders() { clerkDemo.render(); }
function startScan() { clerkDemo.fillSample(); }
function verifyOrder() { clerkDemo.lookup(document.getElementById('verifyOrderId').value.trim()); }
function clerkLogout() { clerkDemo.logout(); }
