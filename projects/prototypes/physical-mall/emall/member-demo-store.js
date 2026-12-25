/* Keep this prototype's local examples isolated from other portfolio demos. */
window.demoStore = (() => {
    const prefix='jackie-emall-h5:v1:';
    let warned=false;
    const warn=()=>{
        if(warned)return;warned=true;
        document.querySelectorAll('.login-form-container').forEach(container=>{
            const note=document.createElement('p');note.className='member-demo-note';note.textContent='演示缓存不可用或格式不完整，已使用内置样例；不会删除其他页面的数据。';container.prepend(note);
        });
    };
    const valid=(key,value)=>{
        if(key==='orders')return Array.isArray(value)&&new Set(value.map(order=>order?.id)).size===value.length&&value.every(order=>{
            if(!order||typeof order.id!=='string'||!order.id||!Number.isFinite(order.total)||order.total<0)return false;
            if(!order.product||typeof order.product.name!=='string'||!Number.isFinite(order.product.price)||order.product.price<0)return false;
            if(!['pending','shipping','completed','demo'].includes(order.status)||!['express','pickup'].includes(order.deliveryType)||!['pay','code'].includes(order.purchaseMethod))return false;
            if(order.quantity!==undefined&&(!Number.isInteger(order.quantity)||order.quantity<1))return false;
            if(typeof order.createTime!=='string')return false;
            if(order.clerkReceipt!==undefined&&(!order.clerkReceipt||typeof order.clerkReceipt.operator!=='string'||typeof order.clerkReceipt.at!=='string'))return false;
            for(const field of ['deliveryText','purchaseText','voucher'])if(order[field]!==undefined&&typeof order[field]!=='string')return false;
            for(const [field,keys] of [['address',['name','phone','region','detail']],['pickupStore',['name','address','time']],['logistics',['company','trackingNo']]]){
                if(order[field]!==undefined&&(!order[field]||typeof order[field]!=='object'||keys.some(key=>order[field][key]!==undefined&&typeof order[field][key]!=='string')))return false;
            }
            return true;
        });
        if(key==='userData')return value&&typeof value.isLoggedIn==='boolean'&&typeof value.phone==='string'&&Array.isArray(value.addresses)&&value.addresses.every(address=>address&&['id','name','phone','region','detail'].every(field=>typeof address[field]==='string'));
        if(key==='clerkData')return value&&typeof value.isLoggedIn==='boolean'&&typeof value.username==='string';
        return false;
    };
    return {
        read(key,fallback){
            try{const raw=localStorage.getItem(prefix+key);if(raw===null)return fallback;const value=JSON.parse(raw);if(valid(key,value))return value;warn();}
            catch{warn();}
            return fallback;
        },
        write(key,json){try{localStorage.setItem(prefix+key,json);return true;}catch{warn();return false;}}
    };
})();
