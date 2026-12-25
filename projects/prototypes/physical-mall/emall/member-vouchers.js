/* Historical examples, never a live coupon balance or a redemption operation. */
const memberVouchers = (() => {
    const samples = [
        {id:'V001',name:'蓝牙耳机兑换券',value:299,productId:'SP001',expire:'2025-12-31',originalState:'available'},
        {id:'V002',name:'运动T恤兑换券',value:199,productId:'SP003',expire:'2025-06-30',originalState:'used'},
        {id:'V003',name:'智能手表兑换券',value:1999,productId:'SP002',expire:'2025-08-15',originalState:'available'},
        {id:'V004',name:'坚果礼盒兑换券',value:158,productId:'SP004',expire:'2025-04-01',originalState:'expired'}
    ];
    const container = document.getElementById('voucherListPage');
    const node = (tag,text = '',className = '') => {const element = document.createElement(tag);element.textContent = text;element.className = className;return element;};
    const today = () => {const now = new Date();return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');};
    const state = (sample,date) => sample.originalState === 'used' ? 'used' : sample.originalState === 'expired' || date > sample.expire ? 'expired' : 'available';
    const labels = {available:'可用样例',used:'已使用（样例）',expired:'已过期（样例）'};
    let filter = 'all', lastDate = '';
    const note = node('p','','member-demo-note');
    const filters = node('div','','member-voucher-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','券样例状态');
    const result = node('p','','member-checkout-feedback');result.id = 'voucherResults';result.setAttribute('role','status');
    const list = node('div');list.id = 'voucherCards';
    for(const [key,label] of [['all','全部'],['available','可用样例'],['used','已使用'],['expired','已过期']]){
        const button = node('button',label,'filter-tag');button.type = 'button';button.dataset.filter = key;
        button.addEventListener('click',()=>{filter = key;paint(today());});filters.append(button);
    }
    container.replaceChildren(note,filters,result,list);
    function paint(date) {
        const oldSource = memberReturnFocus.get('voucher');
        const restoreId = oldSource?.dataset.voucherId;
        const visible = samples.filter(sample=>filter === 'all' || state(sample,date) === filter);
        note.textContent = '历史券样例 · 状态参考本机日期 ' + date + '。未使用券在有效期当日结束后显示过期，已使用样例保留原状态。不是实际券库存，查看商品不会用券或扣券。';
        for(const button of filters.querySelectorAll('button')){const selected = button.dataset.filter === filter;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));}
        result.textContent = '当前显示 ' + visible.length + ' / ' + samples.length + ' 张历史样例。';
        list.replaceChildren();
        if(!visible.length)list.append(node('p','当前日期与筛选条件下没有对应样例。可切换“全部”查看历史记录。','member-demo-note'));
        for(const sample of visible){
            const status = state(sample,date),product = products.find(item=>item.id === sample.productId);
            const card = node('article','','voucher-card');card.dataset.voucherId = sample.id;card.setAttribute('aria-label',sample.name);
            const header = node('div','','voucher-card-header'),left = node('div','','voucher-card-left');
            left.append(node('h2',sample.name,'voucher-card-name'),node('p','样例面额 ¥' + sample.value.toFixed(2),'voucher-card-amount'));
            header.append(left,node('span',labels[status],'voucher-card-status ' + status));
            const body = node('div','','voucher-card-body');
            for(const [label,value] of [['适用商品',product?.name || '样例商品未提供'],['样例有效期至',sample.expire]]){
                const row = node('p','','member-voucher-row');row.append(node('span',label,'voucher-card-label'),node('span',value));body.append(row);
            }
            if(product){const view = node('button','查看适用商品','voucher-use-btn');view.type = 'button';view.dataset.voucherId = sample.id;view.addEventListener('click',()=>viewProduct(sample.id));body.append(view);}
            card.append(header,body);list.append(card);
        }
        if(restoreId && !oldSource.isConnected){const next = [...list.querySelectorAll('button')].find(button=>button.dataset.voucherId === restoreId);if(next)memberReturnFocus.set('voucher',next);}
        lastDate = date;
    }
    function render() {const date = today();if(lastDate !== date)paint(date);}
    function viewProduct(id) {
        const sample = samples.find(item=>item.id === id || products.find(product=>product.id === item.productId)?.name === id);
        if(!sample)return;
        openProductDetail(sample.productId);
        document.getElementById('checkoutFeedback').textContent = '正在查看历史券样例的适用商品，未使用或扣减兑换券。';
    }
    memberDialogs.register('deliveryInfoModal');
    return {render,viewProduct};
})();
function renderVoucherList() { memberVouchers.render(); }
function useVoucher(id) { memberVouchers.viewProduct(id); }
function showVoucherModal() { switchPage('voucher'); }
function showDeliveryInfo() { memberDialogs.open('deliveryInfoModal'); }
