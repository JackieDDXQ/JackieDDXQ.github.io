/* Local-only product configuration and image preview demonstration. */
(() => {
    const feedback = document.getElementById('product-feedback');
    const objectURLs = new Set();
    const managers = {};
    const editor = document.querySelector('.editor-content');
    const toolbar = document.querySelector('.editor-toolbar');
    toolbar.setAttribute('role', 'group');
    toolbar.setAttribute('aria-label', '商品描述格式');
    const commands = ['bold','italic','underline','insertOrderedList','insertUnorderedList','justifyLeft','justifyCenter','justifyRight'];
    const formatButtons = [...toolbar.querySelectorAll('button')];
    let editorRange = null;
    const syncFormatting = () => {
        formatButtons.forEach((button,index) => button.setAttribute('aria-pressed', String(document.queryCommandState(commands[index]))));
    };
    formatButtons.forEach((button,index) => {
        button.setAttribute('aria-label', button.title);
        button.type = 'button';
        button.setAttribute('aria-pressed', 'false');
        button.disabled = !document.queryCommandSupported?.(commands[index]);
    });
    document.addEventListener('selectionchange', () => {
        const selection = getSelection();
        if (selection.rangeCount && editor.contains(selection.getRangeAt(0).commonAncestorContainer)) {
            editorRange = selection.getRangeAt(0).cloneRange();
            syncFormatting();
        }
    });
    window.formatText = command => {
        if (!commands.includes(command)) return;
        editor.focus();
        const selection = getSelection();
        if (editorRange && editor.contains(editorRange.commonAncestorContainer)) {
            selection.removeAllRanges(); selection.addRange(editorRange);
        }
        document.execCommand(command, false, null);
        if (selection.rangeCount) editorRange = selection.getRangeAt(0).cloneRange();
        syncFormatting();
        feedback.textContent = '描述格式已在本页修改，未保存或发布。';
    };
    document.querySelectorAll('.form-item').forEach((item, index) => {
        const label = item.querySelector('.form-label');
        const field = item.querySelector('.form-control');
        if (field && label) { field.id ||= 'product-field-' + index; label.htmlFor = field.id; }
        const group = item.querySelector('.form-check-group');
        if (group && label) { label.id = 'product-group-' + index; group.setAttribute('role','group'); group.setAttribute('aria-labelledby',label.id); }
    });
    const name = document.querySelector('input[placeholder="请输入商品名称"]');
    const price = document.querySelector('input[placeholder="请输入商品价格"]');
    name.required = true;
    price.type = 'number'; price.min = '0'; price.step = '0.01';
    const update = type => {
        const manager = managers[type];
        [...manager.container.querySelectorAll('.image')].forEach((item, index) => {
            const move = item.querySelector('.sort-btn');
            move.disabled = index === 0;
            move.setAttribute('aria-label', `将${manager.label}第 ${index + 1} 张向前移动`);
            item.querySelector('.remove-btn').setAttribute('aria-label', `移除${manager.label}第 ${index + 1} 张`);
        });
        updateCoverBadge();
    };
    const wire = (item, type) => {
        const move = item.querySelector('.sort-btn');
        move.addEventListener('click', () => {
            const previous = item.previousElementSibling;
            if (previous?.classList.contains('image')) {
                item.parentElement.insertBefore(item, previous); update(type);
                (move.disabled ? item.querySelector('.remove-btn') : move).focus();
                managers[type].status.textContent = '图片顺序已在本页调整；第一张轮播图为封面。';
            }
        });
    };
    for (const [type, id, label, limit] of [['carousel','carouselContainer','轮播图',9],['detail','detailContainer','详情图',20]]) {
        const container = document.getElementById(id), trigger = container.querySelector('.upload');
        container.tabIndex=0;container.setAttribute('role','region');container.setAttribute('aria-label',label+'预览，可横向滚动');
        const status = document.createElement('p');status.className='product-note';status.setAttribute('role','status');container.after(status);
        const input = document.createElement('input');input.type='file';input.accept='image/jpeg,image/png';input.multiple=true;input.hidden=true;container.after(input);
        managers[type]={container,trigger,status,input,label,limit};
        trigger.tabIndex=0;trigger.setAttribute('role','button');trigger.setAttribute('aria-label','添加'+label);
        trigger.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();trigger.click();}});
        container.querySelectorAll('.image').forEach(item=>wire(item,type));
        input.addEventListener('change',async()=>{
            if (managers[type].busy) return;
            const files = [...input.files];
            managers[type].busy = true; input.disabled = true;
            trigger.setAttribute('aria-disabled','true');
            const messages=[];
            let added = 0;
            for(const file of files){
                if(!['image/jpeg','image/png'].includes(file.type)||file.size>5*1024*1024){messages.push(file.name+'：仅支持不超过 5MB 的 JPG/PNG');continue;}
                if(container.querySelectorAll('.image').length>=limit){messages.push('已达'+limit+'张上限');break;}
                const url=URL.createObjectURL(file),img=new Image();img.src=url;img.alt=file.name;
                try{await img.decode();}catch{URL.revokeObjectURL(url);messages.push(file.name+'：无法读取图片');continue;}
                objectURLs.add(url);
                const item=document.createElement('div');item.className='carousel-item image';item.append(img);
                const move=document.createElement('button');move.type='button';move.className='sort-btn';move.textContent='←';move.title='向前移动图片';item.append(move);
                const remove=document.createElement('button');remove.type='button';remove.className='remove-btn';remove.textContent='×';remove.addEventListener('click',()=>window.removeImage(remove,type));item.append(remove);
                container.insertBefore(item,trigger);wire(item,type);added++;
            }
            update(type);status.textContent=(added ? `已在本页预览 ${added} 张图片，未上传。` : '')+messages.join('；');input.value='';
            managers[type].busy = false; input.disabled = false; trigger.removeAttribute('aria-disabled');
        });
        update(type);
    }
    window.uploadImage = type => { if (!managers[type].busy) managers[type].input.click(); };
    window.removeImage = (button,type) => {
        const manager=managers[type],item=button.closest('.image');
        if(type==='carousel'&&manager.container.querySelectorAll('.image').length<=1){manager.status.textContent='轮播图至少保留一张图片。';return;}
        const url=item.querySelector('img').src;
        if(objectURLs.delete(url))URL.revokeObjectURL(url);
        const next=item.nextElementSibling;item.remove();update(type);
        (next?.querySelector('.remove-btn')||manager.trigger).focus();manager.status.textContent='已从本页预览移除图片，未修改任何已发布商品。';
    };
    const check=document.getElementById('check-product');check.hidden=false;
    check.addEventListener('click',()=>{
        document.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
        let invalid=null,message='';
        if(!name.value.trim()){invalid=name;message='请填写商品名称。';}
        else if(!price.validity.valid){invalid=price;message='价格应为非负数，最多两位小数。';}
        else for(const [key,label] of [['purchaseType','购买方式'],['deliveryType','收货方式']]){
            if(!document.querySelector(`input[name="${key}"]:checked`)){invalid=document.querySelector(`input[name="${key}"]`);message='请至少选择一种'+label+'。';break;}
        }
        if(invalid){invalid.setAttribute('aria-invalid','true');invalid.focus();feedback.textContent=message;}
        else feedback.textContent='基础配置检查通过。此结果未验证后台业务规则，未保存或发布商品；图片仅在当前页面预览。';
    });
    document.querySelectorAll('.form-control, .form-check input').forEach(field=>field.addEventListener('input',()=>{field.removeAttribute('aria-invalid');feedback.textContent='配置已修改，请重新检查。';}));
    window.addEventListener('pagehide',event=>{if(!event.persisted){objectURLs.forEach(url=>URL.revokeObjectURL(url));objectURLs.clear();}});
    document.documentElement.dataset.productReady='';
})();
