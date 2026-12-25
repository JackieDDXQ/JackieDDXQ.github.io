/* Dialog presentation and explicitly local sample editing; no server writes. */
document.querySelectorAll('.modal-overlay').forEach((overlay, index) => {
    const body = overlay.querySelector('.modal-body');
    const note = document.createElement('p');
    note.className = 'detail-demo-note';
    note.textContent = '配置演示：此弹层展示本地样例，不连接库存或商品发布服务。';
    body.prepend(note);
    overlay.querySelectorAll('.form-group, .modal-search-group').forEach((group, fieldIndex) => {
        const label = group.querySelector(':scope > label');
        const field = group.querySelector('input:not([type="checkbox"]):not([type="radio"]), select, textarea');
        if (label && field) { field.id ||= `detail-field-${index}-${fieldIndex}`; label.htmlFor = field.id; }
        const checks = group.querySelector('.form-check-group');
        if (label && checks) { label.id ||= `detail-group-${index}-${fieldIndex}`; checks.setAttribute('role','group'); checks.setAttribute('aria-labelledby',label.id); }
    });
    overlay.querySelectorAll('.table-container').forEach(table => {
        table.tabIndex = 0; table.setAttribute('role','region'); table.setAttribute('aria-label','配置样例表，可横向滚动');
    });
});
document.querySelector('#basicInfoModal .toggle input')?.setAttribute('aria-label','商品上架状态（示例）');
const description = document.getElementById('descEditor');
if (description) { description.setAttribute('role','textbox'); description.setAttribute('aria-label','商品详细描述'); description.setAttribute('aria-multiline','true'); }

(() => {
    const overlay = document.getElementById('basicInfoModal');
    const controls = [...overlay.querySelectorAll('input, select')];
    const name = controls[0], price = controls[3], category = controls[2];
    const statusToggle = overlay.querySelector('.toggle input');
    name.required = true;
    price.type = 'number'; price.min = '0'; price.step = '0.01'; price.required = true;
    const capture = () => controls.map(field => ({value:field.value,checked:field.checked}));
    let accepted = capture();
    const feedback = document.createElement('p'); feedback.className='detail-demo-note'; feedback.id='basic-edit-feedback'; feedback.setAttribute('role','status');
    overlay.querySelector('.modal-body').prepend(feedback);
    const opener = document.querySelector('[onclick="openBasicInfoModal()"]');
    const panel = opener.closest('.detail-panel');
    const result = document.createElement('p'); result.className='detail-demo-note';result.setAttribute('role','status');result.hidden=true;panel.append(result);
    const clearErrors = () => { controls.forEach(field=>field.removeAttribute('aria-invalid')); feedback.textContent=''; };
    const syncToggle = () => { overlay.querySelector('.toggle-label').textContent=statusToggle.checked?'上架（示例）':'下架（示例）'; };
    window.openBasicInfoModal = () => {
        controls.forEach((field,index)=>{field.value=accepted[index].value;field.checked=accepted[index].checked;});
        clearErrors();syncToggle();overlay.classList.add('show');
    };
    controls.forEach(field=>{
        field.setAttribute('aria-describedby','basic-edit-feedback');
        field.addEventListener('input',()=>{clearErrors();syncToggle();});
    });
    const apply = overlay.querySelector('.modal-footer .btn-success');
    apply.textContent='应用到本页预览';
    apply.addEventListener('click',()=>{
        clearErrors();let invalid=null,message='';
        if(!name.value.trim()){invalid=name;message='请填写商品名称。';}
        else if(!price.validity.valid){invalid=price;message='请填写非负价格，最多两位小数。';}
        else for(const [key,label] of [['purchaseType','购买方式'],['deliveryType','收货方式']]){
            if(!overlay.querySelector(`input[name="${key}"]:checked`)){invalid=overlay.querySelector(`input[name="${key}"]`);message='请至少选择一种'+label+'。';break;}
        }
        if(invalid){feedback.textContent=message;invalid.setAttribute('aria-invalid','true');invalid.focus();return;}
        const choices = key => [...overlay.querySelectorAll(`input[name="${key}"]:checked`)].map(field=>field.closest('label').textContent.trim()).join('、');
        const values = {'商品名称':name.value.trim(),'分类':category.selectedOptions[0].textContent,'价格':'¥'+Number(price.value).toFixed(2),'商品状态':statusToggle.checked?'上架':'下架','购买方式':choices('purchaseType'),'收货方式':choices('deliveryType')};
        panel.querySelectorAll('.info-item').forEach(item=>{
            const label=item.querySelector('.info-label')?.textContent.trim();
            if(!(label in values))return;
            const value=item.querySelector('.info-value,.status-badge');value.textContent=values[label];
            if(label==='商品状态'){value.classList.toggle('status-online',statusToggle.checked);value.classList.toggle('status-offline',!statusToggle.checked);}
        });
        name.value=name.value.trim();accepted=capture();
        result.hidden=false;result.textContent='基本信息已应用到本页预览，未保存到服务器或发布商品。刷新页面会恢复原始样例；原有时间字段仍为样例。';
        window.closeBasicInfoModal();
    });
})();

(() => {
    const overlay=document.getElementById('detailEditModal');
    const editor=document.getElementById('descEditor');
    const summary=overlay.querySelector('input');
    const preview=document.getElementById('product-description-preview');
    const panel=preview.closest('.detail-panel');
    const summaryPreview=panel.querySelector('.info-value');
    let accepted={summary:summaryPreview.textContent,html:preview.innerHTML}, range=null;
    const commands=['bold','italic','underline','insertOrderedList','insertUnorderedList','justifyLeft','justifyCenter','justifyRight'];
    const buttons=[...overlay.querySelectorAll('.toolbar-btn')];
    const sync=()=>buttons.forEach((button,index)=>button.setAttribute('aria-pressed',String(document.queryCommandState(commands[index]))));
    buttons.forEach((button,index)=>{button.type='button';button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed','false');button.disabled=!document.queryCommandSupported?.(commands[index]);});
    const captureRange=()=>{
        const selection=getSelection();
        if(selection.rangeCount&&editor.contains(selection.getRangeAt(0).commonAncestorContainer)){range=selection.getRangeAt(0).cloneRange();sync();}
    };
    document.addEventListener('selectionchange',captureRange);
    editor.addEventListener('keyup',captureRange);
    editor.addEventListener('pointerup',captureRange);
    editor.addEventListener('focusout',captureRange);
    window.formatDescText=command=>{
        if(!commands.includes(command))return;
        const saved=range?.cloneRange();
        editor.focus();
        if(saved&&editor.contains(saved.commonAncestorContainer)){const selection=getSelection();selection.removeAllRanges();selection.addRange(saved);}
        document.execCommand(command,false,null);
        const selection=getSelection();
        if(selection.rangeCount&&editor.contains(selection.getRangeAt(0).commonAncestorContainer))range=selection.getRangeAt(0).cloneRange();
        sync();
    };
    window.editProductDesc=()=>{summary.value=accepted.summary;editor.innerHTML=accepted.html;range=null;buttons.forEach(button=>button.setAttribute('aria-pressed','false'));overlay.classList.add('show');};
    // Retain only supported formatting when showing editable content outside the editor.
    const clean=node=>{
        if(node.nodeType===Node.TEXT_NODE)return document.createTextNode(node.textContent);
        if(node.nodeType!==Node.ELEMENT_NODE)return document.createTextNode('');
        if(['SCRIPT','STYLE','IFRAME','OBJECT','IMG','SVG'].includes(node.tagName))return document.createTextNode('');
        const tag=['B','STRONG','I','EM','U','UL','OL','LI','P','DIV','BR','SPAN'].includes(node.tagName)?node.tagName.toLowerCase():'span';
        const result=document.createElement(tag);
        if(['left','center','right'].includes(node.style.textAlign))result.style.textAlign=node.style.textAlign;
        [...node.childNodes].forEach(child=>result.append(clean(child)));return result;
    };
    const result=document.createElement('p');result.className='detail-demo-note';result.setAttribute('role','status');result.hidden=true;panel.append(result);
    const apply=overlay.querySelector('.modal-footer .btn-success');apply.textContent='应用到本页预览';
    apply.addEventListener('click',()=>{
        summaryPreview.textContent=summary.value;
        preview.replaceChildren(...[...editor.childNodes].map(clean));
        accepted={summary:summary.value,html:preview.innerHTML};
        result.hidden=false;result.textContent='商品简介和描述已应用到本页预览，未保存或发布。刷新会恢复原始样例。';
        window.closeDetailEditModal();
    });
})();
